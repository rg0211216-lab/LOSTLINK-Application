
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const reportRoutes = require("./routes/reportRoutes");
const claimRoutes = require("./routes/claimRoutes");
const contactRoutes = require("./routes/contactRoutes");
const adminRoutes = require("./routes/adminRoutes");

require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 5000;


// 1. Middleware
app.use(cors());
app.use(express.json({ limit: "5mb" }));


// 2. Import Authentication Routes
const authRoutes = require("./routes/authRoutes");


// 3. Use Authentication Routes
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/admin", adminRoutes);


// 4. Home Route
app.get("/", (req, res) => {
    res.send("Welcome to LostLink Backend!");
});


// 5. Connect MongoDB
mongoose.connect(process.env.MONGODB_URI)

    .then(() => {

        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`LostLink server running on port ${PORT}`);
        });

    })

    .catch((error) => {

        console.error("MongoDB Connection Failed:");
        console.error(error.message);

    });
