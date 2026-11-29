
const mongoose = require("mongoose");

// ========================================
// CLAIM REQUEST SCHEMA
// ========================================

const claimSchema = new mongoose.Schema({

    // Related Found Item
    reportId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Report",
        required: true
    },

    itemName: {
        type: String,
        required: true
    },

    // Item Reporter Information
    reporterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },

    reporterName: {
        type: String,
        required: true
    },

    reporterEmail: {
        type: String,
        required: true,
        lowercase: true
    },

    // Claimant Information
    claimantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },

    claimantName: {
        type: String,
        required: true
    },

    claimantEmail: {
        type: String,
        required: true,
        lowercase: true
    },

    claimantPhone: {
        type: String,
        required: true
    },

    // Ownership Explanation
    explanation: {
        type: String,
        required: true,
        minlength: 20
    },

    // Claim Status
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    },

    reviewedAt: {
        type: Date,
        default: null
    },

    rejectionReason: {
        type: String,
        default: null
    }

}, {
    timestamps: true
});


// Prevent duplicate pending claims by the same student
claimSchema.index(
    {
        reportId: 1,
        claimantId: 1
    },
    {
        unique: true,
        partialFilterExpression: {
            status: "Pending"
        }
    }
);


// Create Claim Model
const Claim = mongoose.model("Claim", claimSchema);

module.exports = Claim;
