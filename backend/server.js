require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic Route for testing
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Proof-of-Work API is running' });
});

// Routes
const authRoutes = require('./routes/authRoutes');
const developerRoutes = require('./routes/developerRoutes');
const projectRoutes = require('./routes/projectRoutes');
const { protect } = require('./middleware/authMiddleware');

app.use('/api/auth', authRoutes);
app.use('/api/developers', protect, developerRoutes);
app.use('/api/projects', protect, projectRoutes);

// Connect to MongoDB using Memory Server for easy testing
const { MongoMemoryServer } = require('mongodb-memory-server');

const startServer = async () => {
    try {
        const mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();

        await mongoose.connect(mongoUri);
        console.log(`Connected to in-memory MongoDB at ${mongoUri}`);

        // No longer seeding mock data per user request
        // The database will start empty for real-world verification

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error('Error starting server:', err);
    }
};

startServer();
