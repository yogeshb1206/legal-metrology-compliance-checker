const express = require("express");
const { createClient } = require("@supabase/supabase-js");

const router = express.Router();

// POST /api/inspection
router.post("/", async (req, res) => {
    console.log("Inspection save request received");

    try {
        // -----------------------------------------
        // 1. Get Supabase access token
        // -----------------------------------------
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authorization token is required."
            });
        }

        const accessToken = authHeader.replace("Bearer ", "");

        // -----------------------------------------
        // 2. Create Supabase client for this user
        // -----------------------------------------
        const supabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_ANON_KEY,
            {
                global: {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                }
            }
        );

        // -----------------------------------------
        // 3. Verify logged-in user
        // -----------------------------------------
        const {
            data: { user },
            error: userError
        } = await supabase.auth.getUser();

        if (userError || !user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token."
            });
        }

        console.log("Authenticated user:", user.id);

        // -----------------------------------------
        // 4. Read request body
        // -----------------------------------------
        const {
            productId,
            extractedData,
            visualCheck,
            ruleCheckResult,
            complianceStatus,
            evidenceImageUrl,
            notes
        } = req.body;

        // -----------------------------------------
        // 5. Validate required fields
        // -----------------------------------------
        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "productId is required."
            });
        }

        if (!complianceStatus) {
            return res.status(400).json({
                success: false,
                message: "complianceStatus is required."
            });
        }

        const allowedStatuses = [
            "COMPLIANT",
            "NON-COMPLIANT",
            "NEEDS REVIEW"
        ];

        if (!allowedStatuses.includes(complianceStatus)) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid complianceStatus. Allowed values: COMPLIANT, NON-COMPLIANT, NEEDS REVIEW."
            });
        }

        // -----------------------------------------
        // 6. Insert inspection
        // -----------------------------------------
        const { data, error } = await supabase
            .from("inspections")
            .insert({
                product_id: productId,
                user_id: user.id,
                extracted_data: extractedData || {},
                visual_check: visualCheck || {},
                rule_check_result: ruleCheckResult || {},
                compliance_status: complianceStatus,
                evidence_image_url: evidenceImageUrl || null,
                notes: notes || null
            })
            .select()
            .single();

        if (error) {
            console.error("Supabase insert error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to save inspection.",
                error: error.message
            });
        }

        // -----------------------------------------
        // 7. Return saved inspection
        // -----------------------------------------
        res.status(201).json({
            success: true,
            message: "Inspection saved successfully",
            inspection: data
        });

    } catch (error) {
        console.error("Inspection Error:", error);

        res.status(500).json({
            success: false,
            message: "Inspection save failed.",
            error: error.message
        });
    }
});

module.exports = router;