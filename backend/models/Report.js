
const mongoose = require("mongoose");

// Report Schema
const reportSchema = new mongoose.Schema({

    // Item Information
    itemType: {
        type: String,
        required: true,
        enum: ["Lost", "Found"]
    },

    itemName: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    location: {
        type: String,
        required: true,
        trim: true
    },

    itemDate: {
        type: String,
        required: true
    },

    // Reporter Information
    studentName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        lowercase: true
    },

    phone: {
        type: String,
        required: true
    },

    // Image (Base64 or null)
    image: {
        type: String,
        default: null
    },

    // Student who created this report
    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },

    // Report Status
    status: {
        type: String,
        enum: ["Pending", "Resolved"],
        default: "Pending"
    }

}, {
    timestamps: true
});

// Create Model
const Report = mongoose.model("Report", reportSchema);

module.exports = Report;
