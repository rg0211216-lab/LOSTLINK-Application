
const express = require("express");
const ContactMessage = require("../models/ContactMessage");

const router = express.Router();

// POST - Submit Contact Message
router.post("/", async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Validate required fields
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all fields."
            });
        }

        if (message.trim().length < 10) {
            return res.status(400).json({
                success: false,
                message: "Message must contain at least 10 characters."
            });
        }

        // Save message in MongoDB
        const newMessage = await ContactMessage.create({
            name,
            email,
            subject,
            message
        });

        res.status(201).json({
            success: true,
            message: "Your message has been submitted successfully!",
            contactMessage: newMessage
        });

    } catch (error) {
        console.error("Contact Message Error:", error);

        res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again later."
        });
    }
});

module.exports = router;
