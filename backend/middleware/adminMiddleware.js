
const adminMiddleware = (req, res, next) => {

    // Check whether logged-in user is an admin
    if (req.student.role !== "admin") {

        return res.status(403).json({
            success: false,
            message: "Access denied. Admin privileges required."
        });

    }

    // Allow admin to continue
    next();

};

// Export Middleware
module.exports = adminMiddleware;
