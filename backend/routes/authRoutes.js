
const express = require("express");
const Student = require("../models/Student");
const jwt = require("jsonwebtoken");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// =========================================
// STUDENT REGISTRATION API
// POST /api/auth/register
// =========================================

router.post("/register", async (req, res) => {

    try {

        // 1. Get data from frontend
        const {
            fullName,
            email,
            college,
            studentId,
            password
        } = req.body;


        // 2. Check required fields
        if (!fullName || !email || !college || !studentId || !password) {

            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });

        }


        // 3. Validate email
        const normalizedEmail = email.trim().toLowerCase();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });

        }


        // 4. Validate password
        if (password.length < 8) {

            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });

        }


        // 5. Check existing student
        const existingStudent = await Student.findOne({
            email: normalizedEmail
        });

        if (existingStudent) {

            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });

        }


        // 6. Create new student
        const newStudent = new Student({

            fullName: fullName.trim(),
            email: normalizedEmail,
            college: college.trim(),
            studentId: studentId.trim(),
            password: password

        });


        // 7. Save student in MongoDB
        // Password will be hashed by Student.js pre-save middleware
        await newStudent.save();


        // 8. Send success response
        return res.status(201).json({

            success: true,

            message: "Student registered successfully!",

            student: {
                id: newStudent._id,
                fullName: newStudent.fullName,
                email: newStudent.email,
                college: newStudent.college,
                studentId: newStudent.studentId,
                role: newStudent.role || "student"
            }

        });

    } catch (error) {

        console.error("Registration Error:", error);

        // Handle duplicate email index error
        if (error.code === 11000) {

            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });

        }

        return res.status(500).json({
            success: false,
            message: "Server error. Please try again later."
        });

    }

});


/* =========================================
   STUDENT LOGIN API
   POST /api/auth/login
========================================= */

router.post("/login", async (req, res) => {

    try {

        // 1. Get login details
        const { email, password } = req.body;


        // 2. Check required fields
        if (!email || !password) {

            return res.status(400).json({
                success: false,
                message: "Please enter email and password."
            });

        }


        // 3. Find student in MongoDB
        const normalizedEmail = email.trim().toLowerCase();

        const student = await Student.findOne({
            email: normalizedEmail
        });


        // 4. Check whether student exists
        if (!student) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }


        // 5. Compare entered password with hashed password
        const isPasswordCorrect = await student.comparePassword(password);

        if (!isPasswordCorrect) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }


        // 6. Generate JWT token
        const token = jwt.sign(
            {
                id: student._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );


        // 7. Send successful login response
        return res.status(200).json({

            success: true,

            message: "Login successful!",

            token: token,

            student: {
                id: student._id,
                fullName: student.fullName,
                email: student.email,
                college: student.college,
                studentId: student.studentId,
                role: student.role || "student"
            }

        });

    } catch (error) {

        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error. Please try again later."
        });

    }

});


// ========================================
// PROTECTED TEST ROUTE
// ========================================

router.get("/profile", authMiddleware, (req, res) => {

    res.status(200).json({
        success: true,
        message: "Authentication successful!",
        student: req.student
    });

});




module.exports = router;
