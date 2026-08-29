"""
Test suite for the Legal Rule Engine (Member 4).
Covers the exact scenarios promised in the team's SIH PPT:
  - Fully compliant product      -> all PASS
  - Missing declaration          -> FAIL, HIGH severity
  - Blurry / unclear label       -> REVIEW (not a false FAIL)
  - Low OCR confidence           -> REVIEW, never hallucinated as PASS
  - Poor image quality           -> REVIEW with rescan message
  - Font height violation        -> FAIL on RULE-009
Run: python3 test_rule_engine.py
"""

from rule_engine import validate_product

def run_case(name, extracted, cv, category):
    print(f"\n=== {name} ({category}) ===")
    results = validate_product(extracted, cv, category)
    for r in results:
        print(f"  {r['rule_id']:10s} {r['status']:6s} [{r['severity']:6s}] {r['description']}")
    return results


# 1. Fully compliant product
run_case(
    "Product A — Fully Compliant",
    extracted={
        "product_name": {"value": "ABC Biscuits", "confidence": 98},
        "manufacturer": {"value": "XYZ Foods, Mumbai", "confidence": 96},
        "net_quantity": {"value": "500g", "confidence": 99},
        "mrp": {"value": "₹120 inclusive of all taxes", "confidence": 95},
        "packing_date": {"value": "09/2026", "confidence": 90},
        "consumer_care": {"value": "1800-XXXX", "confidence": 88},
        "unit_sale_price": {"value": "₹240/kg", "confidence": 80},
    },
    cv={
        "font_analysis": {
            "mrp": {"char_height_mm": 1.5, "status": "pass"},
            "manufacturer": {"char_height_mm": 1.4, "status": "pass"},
        },
        "readability": {"mrp": "clear", "manufacturer": "clear"},
        "placement": {"mrp": "front", "manufacturer": "back"},
        "image_quality": {"overall": "good"},
    },
    category="FOOD",
)

# 2. Missing MRP declaration entirely
run_case(
    "Product B — Missing MRP",
    extracted={
        "product_name": {"value": "Cool Drink", "confidence": 95},
        "manufacturer": {"value": "Fizz Co.", "confidence": 92},
        "net_quantity": {"value": "1L", "confidence": 97},
        "mrp": {"value": None, "confidence": 0},
        "packing_date": {"value": "08/2026", "confidence": 91},
        "consumer_care": {"value": "care@fizz.com", "confidence": 85},
    },
    cv={
        "font_analysis": {},
        "readability": {},
        "placement": {},
        "image_quality": {"overall": "good"},
    },
    category="FOOD",
)

# 3. Poor image quality -> should trigger rescan REVIEW, not a hard FAIL
run_case(
    "Product C — Poor Image Quality",
    extracted={
        "product_name": {"value": "Snack Pack", "confidence": 55},
        "manufacturer": {"value": "Unclear Foods", "confidence": 40},
        "net_quantity": {"value": "200g", "confidence": 88},
        "mrp": {"value": "₹45", "confidence": 60},
        "packing_date": {"value": None, "confidence": 0},
        "consumer_care": {"value": None, "confidence": 0},
    },
    cv={
        "font_analysis": {},
        "readability": {"mrp": "blurred"},
        "placement": {"mrp": "front"},
        "image_quality": {"overall": "poor"},
    },
    category="FOOD",
)

# 4. Low-confidence OCR field -> must go to REVIEW, never silently PASS or hallucinate
run_case(
    "Product D — Low Confidence MRP",
    extracted={
        "product_name": {"value": "Choco Bar", "confidence": 97},
        "manufacturer": {"value": "Sweet Co.", "confidence": 94},
        "net_quantity": {"value": "50g", "confidence": 96},
        "mrp": {"value": "₹1O", "confidence": 45},  # OCR misread "10" as "1O", low confidence
        "packing_date": {"value": "07/2026", "confidence": 89},
        "consumer_care": {"value": "1800-YYYY", "confidence": 90},
    },
    cv={
        "font_analysis": {"mrp": {"char_height_mm": 1.2, "status": "pass"}},
        "readability": {"mrp": "clear"},
        "placement": {"mrp": "front"},
        "image_quality": {"overall": "good"},
    },
    category="FOOD",
)

# 5. Multiple issues at once (font fail + missing field + review)
run_case(
    "Product E — Multiple Issues",
    extracted={
        "product_name": {"value": "Mystery Item", "confidence": 90},
        "manufacturer": {"value": None, "confidence": 0},
        "net_quantity": {"value": "abc", "confidence": 70},  # bad format
        "mrp": {"value": "₹99", "confidence": 92},
        "packing_date": {"value": "2026", "confidence": 55},  # incomplete date, low conf
        "consumer_care": {"value": "N/A", "confidence": 30},
    },
    cv={
        "font_analysis": {"mrp": {"char_height_mm": 0.5, "status": "fail"}},
        "readability": {"manufacturer": "occluded"},
        "placement": {"mrp": "front"},
        "image_quality": {"overall": "fair"},
    },
    category="FOOD",
)

print("\n\nAll test cases executed. Review outputs above against expected PPT-promised behavior.")
