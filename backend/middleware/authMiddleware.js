
const jwt = require("jsonwebtoken");
const Student = require("../models/Student");

// JWT Authentication Middleware
const authMiddleware = async (req, res, next) => {

    try {

        // 1. Get Authorization Header
        const authHeader = req.headers.authorization;

        // 2. Check whether token exists
        if (!authHeader || !authHeader.startsWith("Bearer ")) {

            return res.status(401).json({
                success: false,
                message: "Access denied. Please login first."
            });

        }

        // 3. Extract Token
        const token = authHeader.split(" ")[1];

        // 4. Verify JWT Token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 5. Find Student in Database
        const student = await Student.findById(decoded.id).select("-password");

        if (!student) {

            return res.status(401).json({
                success: false,
                message: "Student account not found."
            });

        }

        // 6. Attach Student Information to Request
        req.student = student;

        // 7. Allow Next Middleware or Route
        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token. Please login again."
        });

    }

};

// Export Middleware
module.exports = authMiddleware;
