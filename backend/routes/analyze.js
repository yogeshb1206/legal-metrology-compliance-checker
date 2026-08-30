const express = require("express");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");

const { createInspection } = require("../utils/inspectionService");

const router = express.Router();

// Member 2 AI pipeline
const PYTHON_SCRIPT = path.join(__dirname, "..", "ai-pipeline", "ai_pipeline.py");
const PYTHON_DIR = path.join(__dirname, "..", "ai-pipeline");

// POST /api/analyze
router.post("/", async (req, res) => {

    console.log("\n========================================");
    console.log("Analyze request received");
    console.log("========================================");

    try {

        const {
            inspectionId,
            imagePath
        } = req.body;

        // -----------------------------------------
        // 1. Validate input
        // -----------------------------------------

        if (!inspectionId) {
            return res.status(400).json({
                success: false,
                message: "inspectionId is required."
            });
        }

        if (!imagePath) {
            return res.status(400).json({
                success: false,
                message: "imagePath is required."
            });
        }

        console.log("Inspection ID:", inspectionId);
        console.log("Image path:", imagePath);

        // -----------------------------------------
        // 2. Check image
        // -----------------------------------------

        if (!fs.existsSync(imagePath)) {

            return res.status(404).json({
                success: false,
                message: "Image file not found.",
                imagePath
            });

        }

        // -----------------------------------------
        // 3. Check Member 2 pipeline
        // -----------------------------------------

        if (!fs.existsSync(PYTHON_SCRIPT)) {

            return res.status(500).json({
                success: false,
                message: "Member 2 AI pipeline not found.",
                pipeline: PYTHON_SCRIPT
            });

        }

        console.log(
            "Starting Member 2 AI + OCR pipeline..."
        );

        // -----------------------------------------
        // 4. Run Python pipeline
        // -----------------------------------------

        const pythonProcess = spawn(
            "python",
            [PYTHON_SCRIPT, imagePath],
            {
                cwd: PYTHON_DIR,
                windowsHide: true
            }
        );

        let stdout = "";
        let stderr = "";

        pythonProcess.stdout.on("data", (data) => {

            const text = data.toString();

            stdout += text;

            console.log("[Python]", text.trim());

        });

        pythonProcess.stderr.on("data", (data) => {

            const text = data.toString();

            stderr += text;

            console.error(
                "[Python Error]",
                text.trim()
            );

        });

        // -----------------------------------------
        // 5. Python finished
        // -----------------------------------------

        pythonProcess.on("close", async (code) => {

            console.log(
                "Python process finished."
            );

            console.log(
                "Exit code:",
                code
            );

            if (code !== 0) {

                return res.status(500).json({
                    success: false,
                    message: "AI + OCR pipeline failed.",
                    error: stderr || stdout
                });

            }

            // -----------------------------------------
            // 6. Read Member 2 output
            // -----------------------------------------

            const outputFile = path.join(
                PYTHON_DIR,
                "final_product.json"
            );

            if (!fs.existsSync(outputFile)) {

                return res.status(500).json({
                    success: false,
                    message:
                        "AI pipeline completed but final_product.json was not created."
                });

            }

            try {

                const finalData = JSON.parse(
                    fs.readFileSync(
                        outputFile,
                        "utf8"
                    )
                );

                console.log(
                    "AI analysis JSON loaded successfully."
                );

                // -----------------------------------------
                // 7. Save analysis to Supabase
                // -----------------------------------------

                console.log(
                    "Saving inspection to Supabase..."
                );

                const inspection = await createInspection({

                    extracted_data: finalData,

                    visual_check: {},

                    compliance_status: "NEEDS REVIEW"

                });

                console.log(
                    "Inspection saved successfully:",
                    inspection.id
                );

                // -----------------------------------------
                // 8. Return result
                // -----------------------------------------

                return res.status(200).json({

                    success: true,

                    message:
                        "Analysis completed successfully",

                    inspectionId,

                    databaseInspectionId:
                        inspection.id,

                    analysis: finalData,

                    pipeline: {

                        ocr: "EasyOCR",

                        ai: "Gemini",

                        source:
                            "Member 2 ai_pipeline.py"

                    },

                    database: {

                        saved: true,

                        table: "inspections",

                        id: inspection.id

                    }

                });

            } catch (error) {

                console.error(
                    "Database / JSON Error:",
                    error
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Analysis completed but database save failed.",

                    error: error.message

                });

            }

        });

    } catch (error) {

        console.error(
            "Analysis Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message: "Analysis failed.",

            error: error.message

        });

    }

});

module.exports = router;




