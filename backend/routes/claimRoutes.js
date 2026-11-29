
const express = require("express");
const mongoose = require("mongoose");
const Claim = require("../models/Claim");
const Report = require("../models/Report");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();



// =========================================
// CHECK EXISTING PENDING CLAIM
// GET /api/claims/check/:reportId
// =========================================

router.get("/check/:reportId", authMiddleware, async (req, res) => {
    try {
        const { reportId } = req.params;

        // Validate MongoDB Report ID
        if (!mongoose.Types.ObjectId.isValid(reportId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID."
            });
        }

        // Check whether report exists
        const report = await Report.findById(reportId);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Item report not found."
            });
        }

        // Check pending claim of the logged-in student
        const existingClaim = await Claim.findOne({
            reportId: report._id,
            claimantId: req.student._id,
            status: "Pending"
        });

        return res.status(200).json({
            success: true,
            hasPendingClaim: Boolean(existingClaim),
            message: existingClaim
                ? "You already have a pending claim for this item."
                : "You can submit a claim for this item."
        });

    } catch (error) {
        console.error("Claim Check Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to check claim status."
        });
    }
});


// =========================================
// GET CLAIMS RECEIVED BY LOGGED-IN STUDENT
// GET /api/claims/received
// =========================================

router.get("/received", authMiddleware, async (req, res) => {

    try {

        // Find claims for items reported by this student
        const claims = await Claim.find({
            reporterId: req.student._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: claims.length,
            claims: claims
        });

    } catch (error) {

        console.error("Received Claims Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch received claim requests."
        });

    }

});


// =========================================
// GET CLAIMS SUBMITTED BY LOGGED-IN STUDENT
// GET /api/claims/my
// =========================================

router.get("/my", authMiddleware, async (req, res) => {

    try {

        const claims = await Claim.find({
            claimantId: req.student._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: claims.length,
            claims: claims
        });

    } catch (error) {

        console.error("My Claims Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your claim requests."
        });

    }

});


// =========================================
// APPROVE OR REJECT A CLAIM
// PATCH /api/claims/:id/review
// =========================================

router.patch("/:id/review", authMiddleware, async (req, res) => {

    try {

        const { id } = req.params;
        const { action, rejectionReason } = req.body;

        // 1. Validate Claim ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid claim ID."
            });
        }

        // 2. Validate action
        if (!["Approved", "Rejected"].includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Action must be Approved or Rejected."
            });
        }

        // 3. Find claim
        const claim = await Claim.findById(id);

        if (!claim) {
            return res.status(404).json({
                success: false,
                message: "Claim request not found."
            });
        }

        // 4. Only item reporter can review
        if (claim.reporterId.toString() !== req.student._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to review this claim."
            });
        }

        // 5. Only pending claims can be reviewed
        if (claim.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This claim has already been reviewed."
            });
        }

        // 6. Find related report
        const report = await Report.findById(claim.reportId);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Related item report not found."
            });
        }

        // 7. Approve claim
        if (action === "Approved") {

            if (report.status === "Resolved") {
                return res.status(400).json({
                    success: false,
                    message: "This item has already been resolved."
                });
            }

            if (report.itemType !== "Found") {
                return res.status(400).json({
                    success: false,
                    message: "Only found items can be approved."
                });
            }

            // Mark selected claim as approved
            claim.status = "Approved";
            claim.reviewedAt = new Date();
            claim.rejectionReason = null;

            await claim.save();

            // Mark item as resolved
            report.status = "Resolved";
            await report.save();

            // Reject all other pending claims for this item
            await Claim.updateMany(
                {
                    reportId: claim.reportId,
                    _id: { $ne: claim._id },
                    status: "Pending"
                },
                {
                    $set: {
                        status: "Rejected",
                        reviewedAt: new Date(),
                        rejectionReason: "Another claim for this item was approved."
                    }
                }
            );

        }

        // 8. Reject claim
        else {

            claim.status = "Rejected";
            claim.reviewedAt = new Date();
            claim.rejectionReason =
                typeof rejectionReason === "string" && rejectionReason.trim()
                    ? rejectionReason.trim()
                    : "The reporter could not verify this claim.";

            await claim.save();

        }

        // 9. Send response
        return res.status(200).json({
            success: true,
            message: action === "Approved"
                ? "Claim approved successfully. Item marked as resolved."
                : "Claim rejected successfully.",
            claim: claim
        });

    } catch (error) {

        console.error("Claim Review Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to review claim request."
        });

    }

});



// ========================================
// SUBMIT CLAIM REQUEST
// POST /api/claims
// ========================================

router.post("/", authMiddleware, async (req, res) => {

    try {

        // 1. Get data from frontend
        const { reportId, phone, explanation } = req.body;


        // 2. Validate required fields
        if (!reportId || !phone || !explanation) {

            return res.status(400).json({
                success: false,
                message: "Please provide all required details."
            });

        }


        // 3. Validate phone number
        if (!/^[0-9]{10}$/.test(phone)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit phone number."
            });

        }


        // 4. Validate explanation
        if (explanation.trim().length < 20) {

            return res.status(400).json({
                success: false,
                message: "Explanation must contain at least 20 characters."
            });

        }


        // 5. Find report
        const report = await Report.findById(reportId);

        if (!report) {

            return res.status(404).json({
                success: false,
                message: "Item report not found."
            });

        }


        // 6. Only Found Items can be claimed
        if (report.itemType !== "Found") {

            return res.status(400).json({
                success: false,
                message: "Only found items can be claimed."
            });

        }


        // 7. Check whether item is already resolved
        if (report.status === "Resolved") {

            return res.status(400).json({
                success: false,
                message: "This item has already been resolved."
            });

        }


        // 8. Prevent claiming own item
        if (
            report.reportedBy.toString() === req.student._id.toString()
        ) {

            return res.status(403).json({
                success: false,
                message: "You cannot claim your own reported item."
            });

        }


        // 9. Prevent duplicate pending claim
        const existingClaim = await Claim.findOne({

            reportId: report._id,

            claimantId: req.student._id,

            status: "Pending"

        });

        if (existingClaim) {

            return res.status(409).json({
                success: false,
                message: "You already have a pending claim for this item."
            });

        }


        // 10. Create claim request
        const newClaim = new Claim({

            reportId: report._id,

            itemName: report.itemName,

            reporterId: report.reportedBy,

            reporterName: report.studentName,

            reporterEmail: report.email,

            claimantId: req.student._id,

            claimantName: req.student.fullName,

            claimantEmail: req.student.email,

            claimantPhone: phone.trim(),

            explanation: explanation.trim()

        });


        // 11. Save claim in MongoDB
        await newClaim.save();


        // 12. Send success response
        return res.status(201).json({

            success: true,

            message: "Claim request submitted successfully!",

            claim: newClaim

        });

    } catch (error) {

        console.error("Claim Submission Error:", error);

        // Handle duplicate pending claim index
        if (error.code === 11000) {

            return res.status(409).json({
                success: false,
                message: "You already have a pending claim for this item."
            });

        }

        return res.status(500).json({

            success: false,

            message: "Unable to submit claim request."

        });

    }

});


// =========================================
// GET ALL CLAIMS - ADMIN ONLY
// GET /api/claims/admin/all
// =========================================

router.get("/admin/all", authMiddleware, adminMiddleware, async (req, res) => {

    try {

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
            message: "Unable to fetch all claims."
        });

    }

});


// =========================================
// ADMIN APPROVE OR REJECT CLAIM
// PATCH /api/claims/admin/:id/review
// =========================================

router.patch("/admin/:id/review", authMiddleware, adminMiddleware, async (req, res) => {

    try {

        const { id } = req.params;
        const { action, rejectionReason } = req.body;

        // 1. Validate Claim ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid claim ID."
            });
        }

        // 2. Validate action
        if (!["Approved", "Rejected"].includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Action must be Approved or Rejected."
            });
        }

        // 3. Find claim
        const claim = await Claim.findById(id);

        if (!claim) {
            return res.status(404).json({
                success: false,
                message: "Claim request not found."
            });
        }

        // 4. Only pending claims can be reviewed
        if (claim.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This claim has already been reviewed."
            });
        }

        // 5. Find related report
        const report = await Report.findById(claim.reportId);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Related item report not found."
            });
        }

        // 6. Approve claim
        if (action === "Approved") {

            if (report.status === "Resolved") {
                return res.status(400).json({
                    success: false,
                    message: "This item has already been resolved."
                });
            }

            if (report.itemType !== "Found") {
                return res.status(400).json({
                    success: false,
                    message: "Only found items can be approved."
                });
            }

            claim.status = "Approved";
            claim.reviewedAt = new Date();
            claim.rejectionReason = null;

            await claim.save();

            // Mark item as resolved
            report.status = "Resolved";
            await report.save();

            // Reject other pending claims for this item
            await Claim.updateMany(
                {
                    reportId: claim.reportId,
                    _id: { $ne: claim._id },
                    status: "Pending"
                },
                {
                    $set: {
                        status: "Rejected",
                        reviewedAt: new Date(),
                        rejectionReason: "Another claim for this item was approved."
                    }
                }
            );

        }

        // 7. Reject claim
        else {

            claim.status = "Rejected";
            claim.reviewedAt = new Date();

            claim.rejectionReason =
                typeof rejectionReason === "string" && rejectionReason.trim()
                    ? rejectionReason.trim()
                    : "Claim rejected by administrator.";

            await claim.save();

        }

        // 8. Send response
        return res.status(200).json({
            success: true,
            message: action === "Approved"
                ? "Claim approved successfully. Item marked as resolved."
                : "Claim rejected successfully.",
            claim: claim
        });

    } catch (error) {

        console.error("Admin Claim Review Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to review claim request."
        });

    }

});



module.exports = router;
