
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// 1. Define Student Schema
const studentSchema = new mongoose.Schema({

    fullName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    college: {
        type: String,
        required: true,
        trim: true
    },

    studentId: {
        type: String,
        required: true,
        trim: true
    },
    role: {
        type: String,
        enum: ["student", "admin"],
        default: "student"
    },

    password: {
        type: String,
        required: true,
        minlength: 8
    }

}, {
    timestamps: true
});


// 2. Hash Password Before Saving
studentSchema.pre("save", async function () {

    // Hash only when password is new or changed
    if (!this.isModified("password")) {
        return;
    }

    const salt = await bcrypt.genSalt(10);

    this.password = await bcrypt.hash(this.password, salt);

});


// 3. Compare Password During Login
studentSchema.methods.comparePassword = async function (candidatePassword) {

    return await bcrypt.compare(candidatePassword, this.password);

};


// 4. Create Student Model
const Student = mongoose.model("Student", studentSchema);


// 5. Export Model
module.exports = Student;
