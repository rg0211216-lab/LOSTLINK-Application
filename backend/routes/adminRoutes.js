
const express = require("express");
const Student = require("../models/Student");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const Claim = require("../models/Claim");

const router = express.Router();


// ========================================
// ADMIN - GET ALL REGISTERED STUDENTS
// GET /api/admin/students
// ========================================

router.get("/students", authMiddleware, adminMiddleware, async (req, res) => {

    try {

        // Fetch all students without their passwords
        const students = await Student.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({

            success: true,
            count: students.length,
            students: students

        });

    } catch (error) {

        console.error("Admin Fetch Students Error:", error);

        return res.status(500).json({

            success: false,
            message: "Unable to fetch students."

        });

    }

});


// ========================================
// ADMIN - GET ALL CONTACT MESSAGES
// GET /api/admin/messages
// ========================================

router.get("/messages", authMiddleware, adminMiddleware, async (req, res) => {

    try {

        const ContactMessage = require("../models/ContactMessage");

        // Fetch all contact messages
        const messages = await ContactMessage.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({

            success: true,
            count: messages.length,
            messages: messages

        });

    } catch (error) {

        console.error("Admin Fetch Messages Error:", error);

        return res.status(500).json({

            success: false,
            message: "Unable to fetch contact messages."

        });

    }

});


// ========================================
// ADMIN - GET ALL CLAIMS
// GET /api/admin/claims
// ========================================

router.get("/claims", authMiddleware, adminMiddleware, async (req, res) => {

    try {

        // Fetch all claims from MongoDB
        const claims = await Claim.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({

            success: true,
            count: claims.length,
            claims: claims

        });

    } catch (error) {

        console.error("Admin Fetch Claims Error:", error);

        return res.status(500).json({

            success: false,
            message: "Unable to fetch claims."

        });

    }

});




module.exports = router;
