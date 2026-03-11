const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    repoUrl: { type: String, required: true },
    liveUrl: { type: String },
    techStack: [{ type: String }],
    commits: { type: Number, default: 0 },
    codeQualityScore: { type: Number, default: 0 }, // Fake score 0-100
    isVerified: { type: Boolean, default: false },
    developer: { type: mongoose.Schema.Types.ObjectId, ref: 'Developer', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
