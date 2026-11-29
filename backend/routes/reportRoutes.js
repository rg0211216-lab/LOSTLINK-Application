
const Claim = require("../models/Claim");
const express = require("express");
const Report = require("../models/Report");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();


// ========================================
// CREATE NEW ITEM REPORT
// POST /api/reports
// ========================================

router.post("/", authMiddleware, async (req, res) => {

    try {

        // 1. Get report details from frontend
        const {
            itemType,
            itemName,
            category,
            description,
            location,
            itemDate,
            phone,
            image
        } = req.body;


        // 2. Check required fields
        if (
            !itemType ||
            !itemName ||
            !category ||
            !description ||
            !location ||
            !itemDate ||
            !phone
        ) {

            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });

        }


        // 3. Create new report
        const newReport = new Report({

            itemType,
            itemName: itemName.trim(),
            category,
            description: description.trim(),
            location: location.trim(),
            itemDate,

            // Get student details from verified JWT
            studentName: req.student.fullName,
            email: req.student.email,

            phone: phone.trim(),
            image: image || null,

            // Connect report with logged-in student
            reportedBy: req.student._id

        });


        // 4. Save report in MongoDB
        await newReport.save();


        // 5. Send success response
        return res.status(201).json({

            success: true,

            message: "Item reported successfully!",

            report: newReport

        });

    } catch (error) {

        console.error("Report Creation Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create report. Please try again."
        });

    }

});


// ========================================
// GET ALL ACTIVE REPORTS
// GET /api/reports
// ========================================

router.get("/", async (req, res) => {

    try {

        // Fetch all reports from MongoDB
        const reports = await Report.find({
            status: { $ne: "Resolved" }
        }).sort({ createdAt: -1 });

        return res.status(200).json({

            success: true,

            count: reports.length,

            reports: reports

        });

    } catch (error) {

        console.error("Fetch Reports Error:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to fetch reports."

        });

    }

});


// ========================================
// GET LOGGED-IN STUDENT'S REPORTS
// GET /api/reports/my
// ========================================

router.get("/my", authMiddleware, async (req, res) => {

    try {

        // Fetch only reports created by the logged-in student
        const reports = await Report.find({
            reportedBy: req.student._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({

            success: true,

            count: reports.length,

            reports: reports

        });

    } catch (error) {

        console.error("Fetch My Reports Error:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to fetch your reports."

        });

    }

});


// ========================================
// UPDATE MY REPORT
// PATCH /api/reports/:id
// ========================================

router.patch("/:id", authMiddleware, async (req, res) => {

    try {

        const reportId = req.params.id;

        if (!/^[0-9a-fA-F]{24}$/.test(reportId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID."
            });
        }

        const {
            itemType,
            itemName,
            category,
            description,
            location,
            itemDate,
            phone,
            image
        } = req.body;

        if (
            !itemType ||
            !itemName ||
            !category ||
            !description ||
            !location ||
            !itemDate ||
            !phone
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        // Convert lowercase values into schema format
        const formattedItemType =
            itemType.toLowerCase() === "lost" ? "Lost" :
            itemType.toLowerCase() === "found" ? "Found" : null;

        if (!formattedItemType) {
            return res.status(400).json({
                success: false,
                message: "Invalid item type."
            });
        }

        // Only update a report owned by the logged-in student
        const report = await Report.findOneAndUpdate(
            {
                _id: reportId,
                reportedBy: req.student._id
            },
            {
                itemType: formattedItemType,
                itemName: itemName.trim(),
                category,
                description: description.trim(),
                location: location.trim(),
                itemDate,
                phone: phone.trim(),
                ...(image !== undefined ? { image: image || null } : {})
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found or you are not authorized to edit it."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Report updated successfully!",
            report
        });

    } catch (error) {

        console.error("Update Report Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update report."
        });

    }

});


// ========================================
// DELETE MY REPORT
// DELETE /api/reports/:id
// ========================================

router.delete("/:id", authMiddleware, async (req, res) => {

    try {

        const reportId = req.params.id;

        if (!/^[0-9a-fA-F]{24}$/.test(reportId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID."
            });
        }

        // Delete only the logged-in student's report
        const report = await Report.findOneAndDelete({
            _id: reportId,
            reportedBy: req.student._id
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found or you are not authorized to delete it."
            });
        }

        // Remove claims connected to this deleted report
        await Claim.deleteMany({
            reportId: report._id
        });

        return res.status(200).json({
            success: true,
            message: "Report deleted successfully."
        });

    } catch (error) {

        console.error("Delete Report Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete report."
        });

    }

});


// ========================================
// ADMIN - GET ALL REPORTS
// GET /api/reports/admin/all
// ========================================

router.get("/admin/all", authMiddleware, adminMiddleware, async (req, res) => {

    try {

        // Fetch all reports, including resolved reports
        const reports = await Report.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({

            success: true,
            count: reports.length,
            reports: reports

        });

    } catch (error) {

        console.error("Admin Fetch Reports Error:", error);

        return res.status(500).json({

            success: false,
            message: "Unable to fetch all reports."

        });

    }

});


// ========================================
// GET SINGLE REPORT BY ID
// GET /api/reports/:id
// ========================================

router.get("/:id", async (req, res) => {

    try {

        // 1. Get Report ID from URL
        const reportId = req.params.id;

        // 2. Validate MongoDB ID
        if (!/^[0-9a-fA-F]{24}$/.test(reportId)) {

            return res.status(400).json({
                success: false,
                message: "Invalid report ID."
            });

        }

        // 3. Find Report in MongoDB
        const report = await Report.findById(reportId);

        // 4. Check Whether Report Exists
        if (!report) {

            return res.status(404).json({
                success: false,
                message: "Report not found."
            });

        }

        // 5. Send Report Details
        return res.status(200).json({

            success: true,

            report: report

        });

    } catch (error) {

        console.error("Fetch Single Report Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch report."
        });

    }

});



module.exports = router;
