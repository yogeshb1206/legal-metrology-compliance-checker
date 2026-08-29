const express = require("express");
const { spawn } = require("child_process");
const {
    updateInspection
} = require("../utils/inspectionService");
const path = require("path");

const router = express.Router();

router.post("/", async (req, res) => {

    console.log("\n========================================");
    console.log("Validation request received");
    console.log("========================================");

    try {

        const {
            inspectionId,
            category,
            analysis,
            visualChecks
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

        if (!analysis) {
            return res.status(400).json({
                success: false,
                message: "analysis is required."
            });
        }

        // -----------------------------------------
        // 2. Get Member 2 product data
        // -----------------------------------------

        const productDetails =
            analysis.product_details || analysis.fields || {};

        console.log("Product details received from Member 2");

        // -----------------------------------------
        // 3. Convert Member 2 format
        //    -> Member 4 format
        // -----------------------------------------

        const extractedData = {};

        for (const [key, value] of Object.entries(productDetails)) {

            if (
                value !== null &&
                value !== undefined &&
                value !== ""
            ) {

                extractedData[key] = {
                    value: value,
                    confidence: 100
                };

            }

        }

        console.log("Converted data for Member 4:");
        console.log(
            JSON.stringify(extractedData, null, 2)
        );

        // -----------------------------------------
        // 4. Locate Python rule engine
        // -----------------------------------------

        const pythonScript = path.join(
            __dirname,
            "..",
            "rule-engine",
            "run_rule_engine.py"
        );

        // -----------------------------------------
        // 5. Prepare Python input
        // -----------------------------------------

        const inputData = {

            category: category || "FOOD",

            extractedData: extractedData,

            visualCheck: visualChecks || {}

        };

        console.log("Starting Python Rule Engine...");

        // -----------------------------------------
        // 6. Start Python
        // -----------------------------------------

        const python = spawn(
            "python",
            [pythonScript]
        );

        let output = "";
        let errorOutput = "";

        python.stdout.on("data", (data) => {

            output += data.toString();

        });

        python.stderr.on("data", (data) => {

            errorOutput += data.toString();

        });

        // -----------------------------------------
        // 7. Python finished
        // -----------------------------------------

        python.on("close", async (code) => {

            console.log(
                "Python process finished with code:",
                code
            );

            if (code !== 0) {

                console.error(
                    "Python Error:",
                    errorOutput
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Rule engine execution failed.",

                    error:
                        errorOutput

                });

            }

            try {

                console.log(
                    "Python output:",
                    output
                );

                const result = JSON.parse(output);

                if (!result.success) {

                    return res.status(500).json({

                        success: false,

                        message:
                            "Rule engine validation failed.",

                        error:
                            result.error

                    });

                }

                // -----------------------------------------
                // 8. Get rule results
                // -----------------------------------------

                const rules =
                    result.results || [];

                const violations =
                    rules.filter(
                        rule =>
                            rule.status === "FAIL"
                    );

                const reviews =
                    rules.filter(
                        rule =>
                            rule.status === "REVIEW"
                    );

                const passed =
                    rules.filter(
                        rule =>
                            rule.status === "PASS"
                    );

                // -----------------------------------------
                // 9. Overall status
                // -----------------------------------------

                let status = "COMPLIANT";

                if (violations.length > 0) {

                    status = "NON-COMPLIANT";

                } else if (reviews.length > 0) {

                    status = "NEEDS REVIEW";

                }

                // -----------------------------------------
                // 10. Compliance score
                // -----------------------------------------

                const score =
                    rules.length > 0
                        ? Math.round(
                            (passed.length / rules.length) * 100
                        )
                        : null;

                // -----------------------------------------
                // 11. Evidence
                // -----------------------------------------

                const evidence =
                    rules
                        .filter(
                            rule =>
                                rule.evidence_required === true
                        )
                        .map(rule => ({

                            ruleId:
                                rule.rule_id,

                            reason:
                                rule.description

                        }));

                // -----------------------------------------
                // 12. Build database result
                // -----------------------------------------

                const ruleCheckResult = {

                    score,

                    violations,

                    reviews,

                    passed,

                    evidence,

                    rules

                };

                console.log(
                    "Saving validation result to Supabase..."
                );

                // -----------------------------------------
                // 13. Update SAME inspection
                // -----------------------------------------

                const updatedInspection =
                    await updateInspection(

                        inspectionId,

                        {

                            rule_check_result:
                                ruleCheckResult,

                            compliance_status:
                                status

                        }

                    );

                console.log(
                    "Inspection updated successfully:",
                    updatedInspection.id
                );

                // -----------------------------------------
                // 14. Final response
                // -----------------------------------------

                return res.json({

                    success: true,

                    message:
                        "Validation completed successfully",

                    inspectionId,

                    category:
                        category || "FOOD",

                    validation: {

                        status,

                        score,

                        violations,

                        reviews,

                        evidence,

                        rules

                    },

                    database: {

                        updated: true,

                        table: "inspections",

                        id:
                            updatedInspection.id

                    },

                    source: {

                        ai:
                            "Member 2 Gemini + EasyOCR",

                        ruleEngine:
                            "Member 4 Python Rule Engine"

                    }

                });

            } catch (error) {

                console.error(
                    "Validation / Database Error:",
                    error
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Validation completed but database update failed.",

                    error:
                        error.message

                });

            }

        });

        // -----------------------------------------
        // 15. Send JSON to Python
        // -----------------------------------------

        python.stdin.write(
            JSON.stringify(inputData)
        );

        python.stdin.end();

    } catch (error) {

        console.error(
            "Validation Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Validation failed.",

            error:
                error.message

        });

    }

});

module.exports = router;

