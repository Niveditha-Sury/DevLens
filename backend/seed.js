require('dotenv').config();
const mongoose = require('mongoose');
const Developer = require('./models/Developer');
const Project = require('./models/Project');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/proof-of-work';

const seedDatabase = async () => {
    try {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(MONGODB_URI);
            console.log('Connected to MongoDB, starting seed...');
        } else {
            console.log('MongoDB already connected, starting seed...');
        }

        // Clear existing data
        await Developer.deleteMany({});
        await Project.deleteMany({});

        console.log('Cleared existing data.');

        // Seed Developers
        const dev1 = await Developer.create({
            name: 'Sarah Chen',
            email: 'sarah@example.com',
            skills: ['React', 'Node.js', 'PostgreSQL', 'AWS', 'GraphQL', 'Docker'],
            authenticityScore: 92
        });

        const dev2 = await Developer.create({
            name: 'Alex Rivera',
            email: 'alex.r@example.com',
            skills: ['Python', 'Django', 'Docker', 'AWS'],
            authenticityScore: 85
        });

        const dev3 = await Developer.create({
            name: 'Jamie Taylor',
            email: 'jamie@example.com',
            skills: ['Vue', 'Express', 'MongoDB'],
            authenticityScore: 68
        });

        // Seed Projects
        const p1 = await Project.create({
            title: 'Global Payment Gateway API',
            description: 'A scalable microservice for connecting legacy banking systems to modern fintech apps, processing over 10K requests/minute with 99.99% uptime.',
            repoUrl: 'https://github.com/example/payments',
            liveUrl: 'https://api.payments.example.com',
            techStack: ['Go', 'PostgreSQL', 'Redis', 'Docker'],
            commits: 462,
            codeQualityScore: 95,
            isVerified: true,
            developer: dev1._id
        });

        const p2 = await Project.create({
            title: 'Real-time AI Document Editor',
            description: 'Collaborative editor using WebSockets and CRDTs to manage concurrent document changes securely.',
            repoUrl: 'https://github.com/example/collab-editor',
            liveUrl: 'https://editor.example.com',
            techStack: ['React', 'Node.js', 'Socket.io', 'MongoDB'],
            commits: 310,
            codeQualityScore: 88,
            isVerified: true,
            developer: dev1._id
        });

        const p3 = await Project.create({
            title: 'Cloud Infrastructure Pipeline',
            description: 'Automated CI/CD pipeline reducing deployment time by 40%.',
            repoUrl: 'https://github.com/example/infra',
            techStack: ['Python', 'Terraform', 'GitHub Actions'],
            commits: 120,
            codeQualityScore: 85,
            isVerified: true,
            developer: dev2._id
        });

        // Associate projects with developers
        dev1.projects = [p1._id, p2._id];
        await dev1.save();

        dev2.projects = [p3._id];
        await dev2.save();

        console.log('Database seeded successfully!');
    } catch (err) {
        console.error('Error seeding database:', err);
    }
};

module.exports = seedDatabase;
