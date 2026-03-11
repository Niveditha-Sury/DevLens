const Project = require('../models/Project');
const Developer = require('../models/Developer');

// Generate Mock Verification Data
const verifyProjectMock = () => {
    // Simulating API calls to GitHub, SonarQube, etc.
    const isVerified = Math.random() > 0.2; // 80% chance of verification success
    const codeQualityScore = Math.floor(Math.random() * 41) + 60; // 60-100 score
    const commits = Math.floor(Math.random() * 500) + 10;
    return { isVerified, codeQualityScore, commits };
};

// Get all projects
exports.getProjects = async (req, res) => {
    try {
        const projects = await Project.find().populate('developer', 'name avatarUrl');
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Create and verify a new project
exports.createProject = async (req, res) => {
    try {
        const { title, description, repoUrl, liveUrl, techStack, developerId } = req.body;

        // Ensure developer exists
        const developer = await Developer.findById(developerId);
        if (!developer) return res.status(404).json({ error: 'Developer not found' });

        // Generate verification mock
        const { isVerified, codeQualityScore, commits } = verifyProjectMock();

        const newProject = new Project({
            title,
            description,
            repoUrl,
            liveUrl,
            techStack,
            developer: developerId,
            isVerified,
            codeQualityScore,
            commits
        });

        const savedProject = await newProject.save();

        // Add project to developer and update total authenticity score
        developer.projects.push(savedProject._id);

        // Recalculate average developer score based on connected projects
        const updatedProjects = await Project.find({ developer: developerId });
        const avgScore = updatedProjects.reduce((acc, p) => acc + p.codeQualityScore, 0) / updatedProjects.length;
        developer.authenticityScore = Math.round(avgScore);

        await developer.save();

        res.status(201).json(savedProject);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// Manual trigger for project verification (mock)
exports.verifyProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ error: 'Project not found' });

        const { isVerified, codeQualityScore, commits } = verifyProjectMock();

        project.isVerified = isVerified;
        project.codeQualityScore = codeQualityScore;
        project.commits = commits;

        await project.save();

        res.json({ message: 'Project verified successfully', project });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}
