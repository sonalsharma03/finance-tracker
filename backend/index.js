
const express = require("express");
const cors = require("cors");
require("dotenv").config({ override: true });

const db = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health API
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Pennywise API is working!"
    });
});

// Home API
app.get("/", (req, res) => {
    res.send("Pennywise Backend is running!");
});

// MySQL connection test
db.getConnection()
    .then(connection => {
        console.log("MySQL connected successfully!");
        connection.release();
    })
    .catch(error => {
        console.error("MySQL connection failed:", error.message);
    });

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
