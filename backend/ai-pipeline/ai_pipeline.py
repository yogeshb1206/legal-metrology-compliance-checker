
"""
ai_pipeline.py
============================================================
AI + OCR PIPELINE
Legal Metrology Project

Flow:
    Product Image
        ↓
    EasyOCR
        ↓
    Gemini
        ↓
    Structured JSON
        ↓
    Member 6 /analyze API

IMPORTANT:
- This file defines analyze()
- DO NOT write: from ai_pipeline import analyze
  inside this file.
============================================================
"""

import os
import json
import re
import tempfile
from pathlib import Path

import cv2
import easyocr
from PIL import Image
from google import genai
from google.genai import types


# ============================================================
# CONFIGURATION
# ============================================================

MODEL_NAME = "gemini-3.6-flash"

BASE_DIR = Path(__file__).resolve().parent

OCR_JSON_FILE = BASE_DIR / "ocr_result.json"
FINAL_JSON_FILE = BASE_DIR / "final_product.json"
PROCESSED_IMAGE_FILE = BASE_DIR / "processed_temp.jpg"


# ============================================================
# OCR READER
# ============================================================

_reader = None


def get_ocr_reader():
    """
    Initialize EasyOCR only once.
    """

    global _reader

    if _reader is None:
        print("Initializing EasyOCR...")
        _reader = easyocr.Reader(
            ["en"],
            gpu=False
        )
        print("EasyOCR initialized successfully.")

    return _reader


# ============================================================
# IMAGE PREPROCESSING
# ============================================================

def preprocess_image(image_path):
    """
    Basic preprocessing for OCR.

    Returns:
        processed image path
    """

    image_path = Path(image_path)

    if not image_path.exists():
        raise FileNotFoundError(
            f"Image not found: {image_path}"
        )

    image = cv2.imread(str(image_path))

    if image is None:
        raise ValueError(
            f"Unable to read image: {image_path}"
        )

    print("Original image loaded successfully.")

    # Resize 2x
    height, width = image.shape[:2]

    resized = cv2.resize(
        image,
        (width * 2, height * 2),
        interpolation=cv2.INTER_CUBIC
    )

    print(
        f"Resized size: "
        f"{resized.shape[1]} x {resized.shape[0]}"
    )

    # Grayscale
    gray = cv2.cvtColor(
        resized,
        cv2.COLOR_BGR2GRAY
    )

    # Gaussian blur
    blurred = cv2.GaussianBlur(
        gray,
        (5, 5),
        0
    )

    # Otsu threshold
    processed = cv2.threshold(
        blurred,
        0,
        255,
        cv2.THRESH_BINARY + cv2.THRESH_OTSU
    )[1]

    cv2.imwrite(
        str(PROCESSED_IMAGE_FILE),
        processed
    )

    print(
        f"Processed image saved: "
        f"{PROCESSED_IMAGE_FILE}"
    )

    return PROCESSED_IMAGE_FILE


# ============================================================
# EASY OCR
# ============================================================

def run_ocr(image_path):
    """
    Run EasyOCR.

    Returns:
        list of OCR regions
    """

    reader = get_ocr_reader()

    print("Running EasyOCR...")
    print("Please wait...")

    results = reader.readtext(
        str(image_path),
        detail=1,
        paragraph=False
    )

    ocr_data = []

    for item in results:

        bounding_box, text, confidence = item

        ocr_data.append({
            "text": text,
            "confidence": round(
                float(confidence),
                4
            ),
            "bounding_box": [
                [
                    int(point[0]),
                    int(point[1])
                ]
                for point in bounding_box
            ]
        })

    with open(
        OCR_JSON_FILE,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            ocr_data,
            file,
            indent=4,
            ensure_ascii=False
        )

    print(
        f"OCR detected "
        f"{len(ocr_data)} text regions."
    )

    print(
        f"OCR data saved: "
        f"{OCR_JSON_FILE}"
    )

    return ocr_data


# ============================================================
# PREPARE OCR TEXT
# ============================================================

def prepare_ocr_text(ocr_data):
    """
    Convert OCR regions into readable text.

    Low-confidence OCR is still passed to Gemini because
    Gemini can use the original image to correct OCR errors.
    """

    lines = []

    for item in ocr_data:

        text = item.get("text", "").strip()

        if text:
            confidence = item.get(
                "confidence",
                0
            )

            lines.append(
                f"{text} "
                f"[OCR confidence: {confidence:.2f}]"
            )

    return "\n".join(lines)


# ============================================================
# GEMINI CLIENT
# ============================================================

def get_gemini_client():
    """
    Create Gemini client.

    API key should be stored in environment variable:

        GEMINI_API_KEY

    Windows PowerShell:

        $env:GEMINI_API_KEY="YOUR_API_KEY"
    """

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:

        raise RuntimeError(
            "GEMINI_API_KEY environment variable "
            "is not set."
        )

    return genai.Client(
        api_key=api_key
    )


# ============================================================
# GEMINI PROMPT
# ============================================================

def build_prompt(ocr_text):
    """
    Prompt Gemini to extract structured product information.

    IMPORTANT:
    Gemini must NOT invent missing values.
    """

    return f"""
You are an AI system for a Legal Metrology packaged-product
inspection project.

Analyze the supplied product package image.

You are given:
1. The original product image.
2. OCR text extracted using EasyOCR.

The OCR may contain spelling errors, missing characters,
incorrect numbers, or incorrectly recognized words.

Use BOTH:
- the original image
- OCR text

to determine the correct information.

============================================================
STRICT EXTRACTION RULES
============================================================

1. NEVER invent information.

2. If a field is not clearly visible or cannot be determined,
   return null.

3. Do not guess numbers.

4. Do not correct a value unless the image provides enough
   evidence.

5. Keep dates exactly as visible where possible.

6. Keep MRP exactly as visible.

7. If multiple values appear, choose the value that is clearly
   associated with the corresponding label.

8. Manufacturer, packer and importer must be kept separate
   where possible.

9. If information is unclear, use null.

10. Country of origin must only be filled if explicitly visible.

============================================================
REQUIRED OUTPUT
============================================================

Return ONLY valid JSON.

Use exactly this structure:

{{
    "product_details": {{
        "product_name": null,
        "brand": null,
        "manufacturer": null,
        "packer": null,
        "importer": null,
        "marketer": null,
        "address": null,
        "net_quantity": null,
        "mrp": null,
        "manufacturing_date": null,
        "expiry_date": null,
        "batch_number": null,
        "consumer_care": null,
        "fssai_license": null,
        "ingredients": null,
        "country_of_origin": null,
        "storage_instructions": null,
        "veg_nonveg": null,
        "barcode": null,
        "other_visible_information": null
    }},

    "ocr_quality": {{
        "total_regions": 0,
        "average_confidence": 0.0,
        "low_confidence_regions": 0
    }}
}}

============================================================
OCR TEXT
============================================================

{ocr_text}

============================================================
FINAL INSTRUCTION
============================================================

Look carefully at the ORIGINAL IMAGE.

OCR is only supporting information.

Return ONLY JSON.
No markdown.
No explanation.
No comments.
"""


# ============================================================
# CLEAN GEMINI RESPONSE
# ============================================================

def clean_json_response(text):
    """
    Remove markdown code fences if Gemini returns them.
    """

    text = text.strip()

    # Remove ```json ... ```
    text = re.sub(
        r"^```json\s*",
        "",
        text,
        flags=re.IGNORECASE
    )

    text = re.sub(
        r"^```\s*",
        "",
        text
    )

    text = re.sub(
        r"\s*```$",
        "",
        text
    )

    return text.strip()


# ============================================================
# OCR QUALITY
# ============================================================

def calculate_ocr_quality(ocr_data):
    """
    Calculate basic OCR quality information.
    """

    if not ocr_data:

        return {
            "total_regions": 0,
            "average_confidence": 0.0,
            "low_confidence_regions": 0
        }

    confidences = [
        float(item.get("confidence", 0))
        for item in ocr_data
    ]

    average = sum(confidences) / len(confidences)

    low_confidence = sum(
        1
        for confidence in confidences
        if confidence < 0.50
    )

    return {
        "total_regions": len(ocr_data),
        "average_confidence": round(
            average,
            4
        ),
        "low_confidence_regions": low_confidence
    }


# ============================================================
# GEMINI ANALYSIS
# ============================================================

def run_gemini(
    image_path,
    ocr_data,
    max_attempts=3
):
    """
    Send image + OCR information to Gemini.

    Includes retry handling for temporary 503 errors.
    """

    client = get_gemini_client()

    ocr_text = prepare_ocr_text(
        ocr_data
    )

    prompt = build_prompt(
        ocr_text
    )

    quality = calculate_ocr_quality(
        ocr_data
    )

    print("Sending image + OCR data to Gemini...")
    print("Please wait...")

    # Load image
    image = Image.open(
        image_path
    )

    last_error = None

    for attempt in range(
        1,
        max_attempts + 1
    ):

        print(
            f"\nAttempt "
            f"{attempt}/{max_attempts}..."
        )

        try:

            response = client.models.generate_content(
                model=MODEL_NAME,

                contents=[
                    types.Content(
                        role="user",
                        parts=[
                            types.Part.from_text(
                                text=prompt
                            ),

                            types.Part.from_bytes(
                                data=open(
                                    image_path,
                                    "rb"
                                ).read(),
                                mime_type=(
                                    "image/jpeg"
                                    if str(image_path).lower().endswith(
                                        (".jpg", ".jpeg")
                                    )
                                    else "image/png"
                                )
                            )
                        ]
                    )
                ]
            )

            if not response.text:

                raise RuntimeError(
                    "Gemini returned an empty response."
                )

            print(
                "Gemini response received successfully."
            )

            cleaned = clean_json_response(
                response.text
            )

            result = json.loads(
                cleaned
            )

            # Add OCR quality generated locally
            if "ocr_quality" not in result:

                result["ocr_quality"] = quality

            else:

                result["ocr_quality"] = quality

            return result

        except json.JSONDecodeError as error:

            last_error = error

            print(
                "Gemini returned invalid JSON."
            )

            print(
                "Raw response:"
            )

            print(
                response.text
                if response
                else "No response"
            )

            break

        except Exception as error:

            last_error = error

            error_text = str(error)

            print(
                f"Request failed: "
                f"{type(error).__name__}"
            )

            print(error)

            # Retry temporary server errors
            if (
                "503" in error_text
                or "UNAVAILABLE" in error_text
                or "high demand" in error_text.lower()
            ):

                if attempt < max_attempts:

                    import time

                    wait_time = 5 * attempt

                    print(
                        f"Gemini server is temporarily busy."
                    )

                    print(
                        f"Retrying in "
                        f"{wait_time} seconds..."
                    )

                    time.sleep(
                        wait_time
                    )

                    continue

            break

    raise RuntimeError(
        f"Gemini analysis failed after "
        f"{max_attempts} attempts. "
        f"Last error: {last_error}"
    )


# ============================================================
# MAIN PIPELINE
# ============================================================

def analyze(image_path):
    """
    MAIN FUNCTION FOR MEMBER 6.

    Input:
        image_path

    Output:
        Python dictionary containing structured product data.

    Example:

        result = analyze("test.jpeg")
    """

    image_path = Path(
        image_path
    ).resolve()

    print("=" * 60)
    print("AI PRODUCT ANALYSIS PIPELINE")
    print("=" * 60)

    print(
        f"Input image: {image_path}"
    )

    # --------------------------------------------------------
    # 1. Validate image
    # --------------------------------------------------------

    if not image_path.exists():

        raise FileNotFoundError(
            f"Image not found: {image_path}"
        )

    # --------------------------------------------------------
    # 2. Preprocess image
    # --------------------------------------------------------

    print("\n[1/3] Image preprocessing...")

    preprocess_image(
        image_path
    )

    # --------------------------------------------------------
    # 3. OCR
    # --------------------------------------------------------

    print("\n[2/3] Running OCR...")

    ocr_data = run_ocr(
        image_path
    )

    # --------------------------------------------------------
    # 4. Gemini
    # --------------------------------------------------------

    print("\n[3/3] Running Gemini analysis...")

    result = run_gemini(
        image_path,
        ocr_data
    )

    # --------------------------------------------------------
    # 5. Save final JSON
    # --------------------------------------------------------

    with open(
        FINAL_JSON_FILE,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            result,
            file,
            indent=4,
            ensure_ascii=False
        )

    print("\n" + "=" * 60)
    print("AI PIPELINE COMPLETED")
    print("=" * 60)

    print(
        f"Final JSON saved to:"
        f"\n{FINAL_JSON_FILE}"
    )

    return result


# ============================================================
# STANDALONE TEST
# ============================================================

if __name__ == "__main__":

    print("=" * 60)
    print("AI + OCR PIPELINE TEST")
    print("=" * 60)

    import sys

    if len(sys.argv) < 2:
        print("Usage: python ai_pipeline.py <image_path>")
        sys.exit(1)

    image_file = Path(sys.argv[1]).resolve()

    try:
        result = analyze(image_file)

        print("\n" + "=" * 60)
        print("FINAL RESULT")
        print("=" * 60)

        print(
            json.dumps(
                result,
                indent=4,
                ensure_ascii=False
            )
        )

    except Exception as error:
        print("\n" + "=" * 60)
        print("PIPELINE ERROR")
        print("=" * 60)

        print(
            f"{type(error).__name__}: "
            f"{error}"
        )

