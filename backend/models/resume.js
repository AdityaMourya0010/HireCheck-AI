import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        unique: true,
        index: true,
    },

    extractedText: {
        type: String,
        required: true,
    },

    score: {
        type: Number,
        default: 0,
    },

    summary: {
        type: String,
        default: "",
    },

    name: {
        type: String,
        default: "",
    },

    phone: {
        type: String,
        default: "",
    },

    email: {
        type: String,
        default: "",
    },

    // ✅ Array of objects
    education: [{
        degree: { type: String, default: "" },
        institution: { type: String, default: "" },
        year: { type: String, default: "" },
        cgpa: { type: String, default: "" }
    }],

    skills: {
        type: [String],
        default: [],
    },

    strengths: {
    type: [String],
    default: [],
    },

    // ✅ Array of objects
    projects: [{
        title: { type: String, default: "" },
        technologies: { type: [String], default: [] },
        description: { type: String, default: "" },
        link: { type: String, default: "" }
    }],

    // ✅ Array of objects
    experience: [{
        company: { type: String, default: "" },
        role: { type: String, default: "" },
        duration: { type: String, default: "" },
        description: { type: String, default: "" }
    }],

    weaknesses: {
        type: [String],
        default: [],
    },

    missingSkills: {
        type: [String],
        default: [],
    },

    // ✅ Array of strings (String se [String] kiya)
    suggestedRole: {
        type: [String],
        default: [],
    },

    recommendations: {
        type: [String],
        default: [],
    },

}, { timestamps: true });

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;