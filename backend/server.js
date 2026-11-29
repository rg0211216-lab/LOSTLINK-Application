
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const reportRoutes = require("./routes/reportRoutes");
const claimRoutes = require("./routes/claimRoutes");
const contactRoutes = require("./routes/contactRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

const PORT = process.env.PORT || 5000;


// 1. CORS CONFIGURATION

const allowedOrigins = [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {

        // Allow requests without an Origin header (e.g. server-side tools)
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    }
}));


// 2. BODY PARSER

app.use(express.json({ limit: "5mb" }));


// 3. API ROUTES

app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/admin", adminRoutes);


// 4. HOME ROUTE

app.get("/", (req, res) => {
    res.status(200).send("Welcome to LostLink Backend!");
});


// 5. HEALTH CHECK ROUTE

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "LostLink backend is running."
    });
});


// 6. CONNECT MONGODB AND START SERVER

mongoose.connect(process.env.MONGODB_URI)

    .then(() => {

        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`LostLink server running on port ${PORT}`);
        });

    })

    .catch((error) => {

        console.error("MongoDB Connection Failed:");
        console.error(error.message);

        process.exit(1);

    });
