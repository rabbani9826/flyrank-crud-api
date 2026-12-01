const express = require("express");

const app = express();

// Root endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to Task Management API",
        status: "success"
    });
});

// Health check endpoint
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "Server is healthy"
    });
});

// Start server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});