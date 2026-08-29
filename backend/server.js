const express = require("express");
const cors = require("cors");
require("dotenv").config();

const scanRoutes = require("./routes/scan");
const analyzeRoutes = require("./routes/analyze");
const validateRoutes = require("./routes/validate");
const inspectionRoutes = require("./routes/inspection");

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

//Scan api
app.use("/api/scan", scanRoutes);
app.use("/api/analyze", analyzeRoutes);
app.use("/api/validate", validateRoutes);
app.use("/api/inspection", inspectionRoutes);

// Test API
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "LegalCheck backend is running",
        member: "Member 6"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`LegalCheck backend running on http://localhost:${PORT}`);
});