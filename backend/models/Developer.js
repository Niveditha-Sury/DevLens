const mongoose = require('mongoose');

const developerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    avatarUrl: { type: String },
    skills: [{ type: String }],
    authenticityScore: { type: Number, default: 0 },
    aiProbabilityScore: { type: Number, default: 0 },
    githubUsername: { type: String },
    totalProjects: { type: Number, default: 0 },
    projects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }]
}, { timestamps: true });

module.exports = mongoose.model('Developer', developerSchema);
