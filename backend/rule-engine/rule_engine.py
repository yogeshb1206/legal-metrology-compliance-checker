"""
LegalCheck — Member 4: Legal Rule Engine
==========================================
Converts Legal Metrology (Packaged Commodities) Rules, 2011 into
machine-readable validation logic.

INPUT  : Member 2's extracted OCR/AI JSON + Member 3's CV/visual JSON + product category
OUTPUT : List of rule-by-rule results (PASS / FAIL / REVIEW / NOT_APPLICABLE)

This module does NOT compute an overall compliance score.
That is Member 6's responsibility (backend/integration).
"""

import json
import re
from datetime import datetime

RULES_DB_PATH = "rules_database.json"

# Confidence below this -> treat as REVIEW even if a value exists
CONFIDENCE_REVIEW_THRESHOLD = 60

# Minimum font height (mm) per Rule 7 — used if Member 3 gives raw mm instead of pass/fail
MIN_FONT_HEIGHT_NORMAL_MM = 1.0
MIN_FONT_HEIGHT_MOLDED_MM = 2.0

# Member 3's CV module uses UPPERCASE field keys (e.g. "MRP").
# Member 2's extraction schema uses lowercase snake_case (e.g. "mrp").
# This maps our internal rule field names -> Member 3's key names.
FIELD_TO_CV_KEY = {
    "mrp": "MRP",
    "manufacturer": "MANUFACTURER",
    "net_quantity": "NET_QUANTITY",
    "product_name": "PRODUCT_NAME",
    "packing_date": "PACKING_DATE",
    "consumer_care": "CONSUMER_CARE",
}


def load_rules(path=RULES_DB_PATH):
    with open(path, "r") as f:
        return json.load(f)


def get_applicable_rules(rules_db, category):
    rule_ids = rules_db["category_field_map"].get(
        category, rules_db["category_field_map"]["DEFAULT"]
    )
    all_rules = {r["rule_id"]: r for r in rules_db["rules"]}
    return [all_rules[rid] for rid in rule_ids]


# ---------------------------------------------------------------------
# Field-level format validators (extend as needed)
# ---------------------------------------------------------------------

def _valid_net_quantity(value: str) -> bool:
    if not value:
        return False
    return bool(re.search(r"\d+\s*(g|kg|ml|l|gram|litre|liter|pcs|n|number)", value.lower()))


def _valid_mrp(value: str) -> bool:
    if not value:
        return False
    has_currency = bool(re.search(r"(₹|rs\.?|inr)", value.lower()))
    return has_currency  # tighten later to also require "inclusive of all taxes" if OCR captures it


def _valid_date(value: str) -> bool:
    if not value:
        return False
    # Accept formats like "09/2026", "Sept 2026", "2026-09"
    patterns = [r"\d{1,2}[/-]\d{4}", r"[A-Za-z]{3,9}\s+\d{4}", r"\d{4}[/-]\d{1,2}"]
    return any(re.search(p, value) for p in patterns)


FORMAT_VALIDATORS = {
    "net_quantity": _valid_net_quantity,
    "mrp": _valid_mrp,
    "packing_date": _valid_date,
}


# ---------------------------------------------------------------------
# Core validation logic
# ---------------------------------------------------------------------

def validate_field_rule(rule, extracted_data):
    """Handles RULE-001 to RULE-008 style rules: presence/format/confidence checks."""
    field = rule["required_field"]
    field_data = extracted_data.get(field)

    # Field not detected at all
    if field_data is None or field_data.get("value") in (None, "", "null"):
        return {
            "rule_id": rule["rule_id"],
            "status": "FAIL",
            "severity": rule["severity"],
            "description": f"{rule['requirement']} — not detected on label",
            "evidence_required": rule["evidence_required"],
        }

    value = field_data.get("value")
    confidence = field_data.get("confidence", 0)

    # Low confidence -> can't be sure, send to human review
    if confidence < CONFIDENCE_REVIEW_THRESHOLD:
        return {
            "rule_id": rule["rule_id"],
            "status": "REVIEW",
            "severity": rule["severity"],
            "description": f"{rule['requirement']} — detected with low confidence ({confidence}%), needs human verification",
            "evidence_required": rule["evidence_required"],
        }

    # Format check, if one is defined for this field
    validator = FORMAT_VALIDATORS.get(field)
    if validator and not validator(str(value)):
        return {
            "rule_id": rule["rule_id"],
            "status": "REVIEW",
            "severity": rule["severity"],
            "description": f"{rule['requirement']} — value '{value}' does not match expected format, needs verification",
            "evidence_required": rule["evidence_required"],
        }

    return {
        "rule_id": rule["rule_id"],
        "status": "PASS",
        "severity": rule["severity"],
        "description": f"{rule['requirement']} — OK",
        "evidence_required": False,
    }


def validate_font_rule(rule, cv_data, extracted_data):
    """
    RULE-009: font/letter height check using Member 3's real CV output.

    IMPORTANT — Member 3's module currently returns character height in
    PIXELS (e.g. "character_height_pixels": 40), not millimeters.
    Rule 7 of the LM(PC) Rules, 2011 specifies the minimum in MILLIMETERS
    (1mm normal print, 2mm molded/embossed). Pixels cannot be converted to
    mm without a physical scale reference (DPI metadata, a known object of
    fixed size in-frame, or a fixed camera-to-package distance).

    Until that calibration exists, we CANNOT legally judge PASS/FAIL on
    font size from pixels alone — doing so would be a fabricated result.
    So every field with only pixel data is correctly routed to REVIEW,
    with the raw pixel value preserved as evidence for a human inspector.
    """
    font_analysis = cv_data.get("font_analysis", {})

    if not font_analysis:
        return {
            "rule_id": rule["rule_id"],
            "status": "REVIEW",
            "severity": rule["severity"],
            "description": "Font size data not available from visual analysis — needs review",
            "evidence_required": True,
        }

    failures = []
    needs_calibration = []

    for field, analysis in font_analysis.items():
        # Case A: Member 3 has already computed a real pass/fail (future state,
        # once mm calibration exists)
        status = analysis.get("status")
        if status == "PASS":
            continue
        if status == "FAIL":
            failures.append(field)
            continue

        # Case B: real mm value is available directly
        if "char_height_mm" in analysis:
            if analysis["char_height_mm"] < MIN_FONT_HEIGHT_NORMAL_MM:
                failures.append(field)
            continue

        # Case C: current actual output — only pixel height, no physical scale.
        # We cannot determine legal compliance from this alone.
        if "character_height_pixels" in analysis:
            needs_calibration.append(field)

    if failures:
        return {
            "rule_id": rule["rule_id"],
            "status": "FAIL",
            "severity": rule["severity"],
            "description": f"Letter height below minimum legal requirement for: {', '.join(failures)}",
            "evidence_required": True,
        }

    if needs_calibration:
        return {
            "rule_id": rule["rule_id"],
            "status": "REVIEW",
            "severity": rule["severity"],
            "description": (
                f"Font height measured in pixels only for: {', '.join(needs_calibration)}. "
                "Cannot verify against the legal 1mm/2mm minimum without a physical scale "
                "reference — flagged for human verification."
            ),
            "evidence_required": True,
        }

    return {
        "rule_id": rule["rule_id"],
        "status": "PASS",
        "severity": rule["severity"],
        "description": "All checked declarations meet minimum font height requirement",
        "evidence_required": False,
    }


def _derive_overall_image_quality(image_quality: dict) -> str:
    """
    Member 3's real output has no single 'overall' field — it gives separate
    resolution / blur / lighting / perspective / cropping values instead.
    We derive an overall verdict ourselves: if resolution is LOW, blur is
    BLURRY, or cropping shows the label isn't fully visible, treat the
    whole image as POOR quality.
    """
    if image_quality.get("resolution") == "LOW":
        return "poor"
    if image_quality.get("blur") == "BLURRY":
        return "poor"
    if image_quality.get("cropping") == "PARTIALLY VISIBLE":
        return "poor"
    return "good"


def validate_placement_readability_rule(rule, cv_data):
    """
    RULE-010: readability + placement + image quality check.

    Member 3's real schema nests readability per field:
      readability.MRP = {"blur": "CLEAR", "contrast": "GOOD",
                          "occlusion": "NONE", "visibility": "FULLY VISIBLE"}
    and image_quality has no single 'overall' key — we derive it.
    """
    readability = cv_data.get("readability", {})
    image_quality = cv_data.get("image_quality", {})

    overall_quality = _derive_overall_image_quality(image_quality)
    if overall_quality == "poor":
        return {
            "rule_id": rule["rule_id"],
            "status": "REVIEW",
            "severity": rule["severity"],
            "description": "Image quality too poor to reliably verify declaration placement/readability — please rescan",
            "evidence_required": True,
        }

    poor_fields = []
    for field, checks in readability.items():
        if not isinstance(checks, dict):
            continue
        if (
            checks.get("blur") == "BLURRY"
            or checks.get("contrast") == "POOR"
            or checks.get("occlusion") not in ("NONE", None)
            or checks.get("visibility") == "PARTIALLY VISIBLE"
        ):
            poor_fields.append(field)

    if poor_fields:
        return {
            "rule_id": rule["rule_id"],
            "status": "REVIEW",
            "severity": rule["severity"],
            "description": f"Readability issues detected for: {', '.join(poor_fields)}",
            "evidence_required": True,
        }

    return {
        "rule_id": rule["rule_id"],
        "status": "PASS",
        "severity": rule["severity"],
        "description": "Declarations are legible and appropriately placed",
        "evidence_required": False,
    }


# ---------------------------------------------------------------------
# Public entry point — this is what Member 6 calls
# ---------------------------------------------------------------------

def validate_product(extracted_data: dict, cv_data: dict, category: str, rules_db_path=RULES_DB_PATH) -> list:
    """
    extracted_data : Member 2's OCR/AI JSON  (fields with {value, confidence})
    cv_data        : Member 3's CV JSON      (font_analysis, readability, placement, image_quality)
    category       : product category string, e.g. "FOOD", "ELECTRONICS", "COSMETICS", "IMPORTED_GENERIC"

    Returns a list of rule result dicts:
    { rule_id, status, severity, description, evidence_required }
    """
    rules_db = load_rules(rules_db_path)
    applicable_rules = get_applicable_rules(rules_db, category)

    results = []
    for rule in applicable_rules:
        if rule["validation_method"] == "cv_measurement" and rule["rule_id"] == "RULE-009":
            results.append(validate_font_rule(rule, cv_data, extracted_data))
        elif rule["validation_method"] == "cv_measurement" and rule["rule_id"] == "RULE-010":
            results.append(validate_placement_readability_rule(rule, cv_data))
        else:
            results.append(validate_field_rule(rule, extracted_data))

    return results


if __name__ == "__main__":
    # ---- test using Member 3's REAL output (Anmol Milkino biscuit packet) ----
    # Simulated Member 2 extraction matching what's actually printed on the pack.
    mock_extracted = {
        "product_name": {"value": "Milkino Milk Flavoured Biscuits", "confidence": 97},
        "manufacturer": {"value": "Anmol Industries Limited, A-1, Industrial Area, Bahadurgarh, Haryana - 124507", "confidence": 95},
        "net_quantity": {"value": "120g", "confidence": 99},
        "mrp": {"value": "₹20.00 (incl. of all taxes)", "confidence": 96},
        "packing_date": {"value": "15/05/2024", "confidence": 92},
        "consumer_care": {"value": "1800 123 4567, care@anmolindustries.com", "confidence": 90},
    }

    # This is Member 3's ACTUAL output (from member3_output.json) for this exact image
    real_cv_data = {
        "font_analysis": {
            "MRP": {"character_height_pixels": 40, "status": "MEASURED"}
        },
        "readability": {
            "MRP": {
                "blur": "CLEAR",
                "contrast": "GOOD",
                "occlusion": "NONE",
                "visibility": "FULLY VISIBLE",
            }
        },
        "placement": {"MRP": {"region": "FRONT"}},
        "image_quality": {
            "resolution": "GOOD",
            "blur": "CLEAR",
            "lighting": "NOT_ANALYZED",
            "perspective": "NOT_ANALYZED",
            "cropping": "FULLY VISIBLE",
        },
        "evidence_regions": [{"field": "MRP", "x": 250, "y": 430, "width": 120, "height": 40}],
        "highlighted_evidence": ["evidence_mrp.jpg"],
    }

    results = validate_product(mock_extracted, real_cv_data, category="FOOD")
    print(json.dumps(results, indent=2))
