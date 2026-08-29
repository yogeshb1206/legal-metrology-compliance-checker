const express = require("express");
const multer = require("multer");
const path = require("path");
const { createWorker } = require("tesseract.js");

const { preprocessImage } = require("../utils/imagePreprocessor");
const { extractProductFields } = require("../utils/ocrProcessor");

const router = express.Router();


// ============================================================
// MULTER STORAGE
// ============================================================

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads"));
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname);
        const filename = `inspection-${Date.now()}${extension}`;

        cb(null, filename);
    }
});


// ============================================================
// MULTER UPLOAD CONFIG
// ============================================================

const upload = multer({
    storage,

    limits: {
        fileSize: 15 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(
                new Error(
                    "Only JPG, PNG and WEBP images are allowed."
                )
            );
        }
    }
});


// ============================================================
// POST /api/scan
// ============================================================

router.post("/", upload.single("image"), async (req, res) => {

    console.log("\n======================================");
    console.log("SCAN REQUEST RECEIVED");
    console.log("======================================");

    // --------------------------------------------------------
    // CHECK IMAGE
    // --------------------------------------------------------

    if (!req.file) {

        return res.status(400).json({
            success: false,
            message: "No product image was uploaded."
        });
    }

    console.log("Image received:", req.file.filename);
    console.log("Original name:", req.file.originalname);
    console.log("File size:", req.file.size);


    let worker = null;

    try {

        // ====================================================
        // STEP 1 — IMAGE PREPROCESSING
        // ====================================================

        console.log("\n[1/4] Starting image preprocessing...");

        const processedImagePath =
            await preprocessImage(req.file.path);

        console.log(
            "Processed image:",
            processedImagePath
        );


        // ====================================================
        // STEP 2 — OCR
        // ====================================================

        console.log("\n[2/4] Starting OCR...");

        worker = await createWorker("eng");

        const result =
            await worker.recognize(processedImagePath);

        const extractedText = result.data.text;

        console.log("\n===== ORIGINAL OCR TEXT =====");
        console.log(extractedText);
        console.log("=============================");


        // ====================================================
        // STEP 3 — NORMALIZE COMMON OCR ERRORS
        // ====================================================

        console.log("\n[3/4] Normalizing OCR text...");

        let normalizedOCRText = extractedText;


        // ----------------------------------------------------
        // NET WEIGHT CORRECTIONS
        // ----------------------------------------------------
        //
        // Tesseract may read:
        //
        // NET WEIGHT © 39.9.
        //
        // instead of:
        //
        // NET WEIGHT 39g
        //
        // ----------------------------------------------------

        normalizedOCRText = normalizedOCRText

            // Specific known OCR result
            .replace(
                /NET\s*WEIGHT\s*[©®]\s*39\.9\.?/gi,
                "NET WEIGHT 39g"
            )

            // Generic version:
            // NET WEIGHT © 39.9 -> NET WEIGHT 39g
            .replace(
                /NET\s*WEIGHT\s*[©®]\s*(\d+)\.9\.?/gi,
                "NET WEIGHT $1g"
            )

            // OCR may produce:
            // NET WEIGHT 39.9.
            .replace(
                /NET\s*WEIGHT\s*(\d+)\.9\.?/gi,
                "NET WEIGHT $1g"
            )

            // OCR may produce:
            // NET WEIGHT © 39g
            .replace(
                /NET\s*WEIGHT\s*[©®]\s*(\d+(?:\.\d+)?)\s*g/gi,
                "NET WEIGHT $1g"
            );


        // ----------------------------------------------------
        // UNIT PRICE NORMALIZATION
        // ----------------------------------------------------
        //
        // Keep unit-price declaration in a consistent format.
        //
        // ----------------------------------------------------

        normalizedOCRText = normalizedOCRText

            .replace(
                /Rs\.?\s*0\.26\s*per\s*g/gi,
                "Rs. 0.26 per g"
            )

            .replace(
                /Rs\.?\s*(\d+(?:\.\d+)?)\s*\/\s*g/gi,
                "Rs. $1 per g"
            );


        // ----------------------------------------------------
        // DATE NORMALIZATION
        // ----------------------------------------------------
        //
        // OCR sometimes creates spaces inside dates.
        //
        // Example:
        // 12 / 10 / 23
        //
        // becomes:
        // 12/10/23
        //
        // ----------------------------------------------------

        normalizedOCRText = normalizedOCRText.replace(
            /(\d{1,2})\s*[\/.-]\s*(\d{1,2})\s*[\/.-]\s*(\d{2,4})/g,
            "$1/$2/$3"
        );


        console.log("\n===== NORMALIZED OCR TEXT =====");
        console.log(normalizedOCRText);
        console.log("===============================");


        // ====================================================
        // STEP 4 — EXTRACT PRODUCT FIELDS
        // ====================================================

        console.log("\n[4/4] Extracting product fields...");

        const productFields =
            extractProductFields(normalizedOCRText);


        console.log("\n===== EXTRACTED PRODUCT FIELDS =====");
        console.log(productFields);
        console.log("====================================");


        // ====================================================
        // TERMINATE OCR WORKER
        // ====================================================

        await worker.terminate();

        worker = null;


        // ====================================================
        // RESPONSE
        // ====================================================

        const inspectionId =
            `INS-${Date.now()}`;


        return res.json({

            success: true,

            message:
                "Product image processed successfully",


            inspection: {
                id: inspectionId,
                status: "OCR_COMPLETED"
            },


            file: {

                originalName:
                    req.file.originalname,

                filename:
                    req.file.filename,

                processedFilename:
                    path.basename(processedImagePath),

                size:
                    req.file.size,

                path:
                    req.file.path,

                mimetype:
                    req.file.mimetype
            },


            ocr: {

                // Keep ORIGINAL OCR text
                text:
                    extractedText,

                // Extracted fields
                fields:
                    productFields
            }

        });


    } catch (error) {

        console.error("\n======================================");
        console.error("OCR PROCESSING ERROR");
        console.error("======================================");

        console.error(error);


        // ----------------------------------------------------
        // TERMINATE WORKER IF STILL RUNNING
        // ----------------------------------------------------

        if (worker) {

            try {

                await worker.terminate();

            } catch (terminateError) {

                console.error(
                    "Worker termination error:",
                    terminateError
                );
            }
        }


        // ----------------------------------------------------
        // ERROR RESPONSE
        // ----------------------------------------------------

        return res.status(500).json({

            success: false,

            message:
                "OCR processing failed.",

            error:
                error.message
        });
    }

});


module.exports = router;