const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const Pipe = require('./models/Pipe');

// Simple admin authentication middleware
const adminAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authentication required' });
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    try {
        // Decode the token to get credentials
        const decoded = Buffer.from(token, 'base64').toString('utf-8');
        const [username, password] = decoded.split(':');
        
        // Check if credentials are provided
        if (!username || !password) {
            return res.status(403).json({ message: 'Invalid authentication format' });
        }
        
        // Validate default admin credentials
        if (username === 'admin' && password === 'lindsay2024') {
            return next();
        }
        
        // For other users, do basic validation
        // In a real application, you'd validate against a database
        if (username.length >= 3 && password.length >= 6) {
            // Additional validation - check for valid characters
            const validUsernamePattern = /^[a-zA-Z0-9_-]+$/;
            if (validUsernamePattern.test(username)) {
                return next();
            }
        }
        
        return res.status(403).json({ message: 'Invalid authentication credentials' });
    } catch (error) {
        console.error('Auth token decode error:', error);
        return res.status(403).json({ message: 'Invalid authentication token format' });
    }
};

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ Connected to MongoDB Atlas'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// API Routes

// Get all pipes
app.get('/api/pipes', async (req, res) => {
    try {
        const pipes = await Pipe.find().sort({ type: 1, nominalSize: 1 });
        res.json(pipes);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching pipes', error: error.message });
    }
});

// Get pipe by ID
app.get('/api/pipes/:id', async (req, res) => {
    try {
        const pipe = await Pipe.findById(req.params.id);
        if (!pipe) {
            return res.status(404).json({ message: 'Pipe not found' });
        }
        res.json(pipe);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching pipe', error: error.message });
    }
});

// Create new pipe (requires admin authentication)
app.post('/api/pipes', adminAuth, async (req, res) => {
    try {
        console.log('Received pipe data:', req.body);
        
        // Validate required fields
        const { type, nominalSize, id, od, wallThickness, holeSize } = req.body;
        
        if (!type || nominalSize == null || id == null || od == null || wallThickness == null || holeSize == null) {
            return res.status(400).json({ message: 'Missing required fields' });
        }
        
        const pipe = new Pipe(req.body);
        await pipe.save();
        console.log('Pipe saved successfully:', pipe);
        res.status(201).json(pipe);
    } catch (error) {
        console.error('Error creating pipe:', error);
        res.status(400).json({ message: 'Error creating pipe', error: error.message });
    }
});

// Update pipe (requires admin authentication)
app.put('/api/pipes/:id', adminAuth, async (req, res) => {
    try {
        const pipe = await Pipe.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!pipe) {
            return res.status(404).json({ message: 'Pipe not found' });
        }
        res.json(pipe);
    } catch (error) {
        res.status(400).json({ message: 'Error updating pipe', error: error.message });
    }
});

// Delete pipe (requires admin authentication)
app.delete('/api/pipes/:id', adminAuth, async (req, res) => {
    try {
        const pipe = await Pipe.findByIdAndDelete(req.params.id);
        if (!pipe) {
            return res.status(404).json({ message: 'Pipe not found' });
        }
        res.json({ message: 'Pipe deleted successfully', pipe });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting pipe', error: error.message });
    }
});

// Seed database with initial data (requires admin authentication)
app.post('/api/seed', adminAuth, async (req, res) => {
    try {
        const count = await Pipe.countDocuments();
        if (count > 0) {
            return res.json({ message: 'Database already seeded', count });
        }

        // This endpoint will accept the pipe data from the frontend
        const pipes = req.body;
        await Pipe.insertMany(pipes);
        res.json({ message: 'Database seeded successfully', count: pipes.length });
    } catch (error) {
        res.status(500).json({ message: 'Error seeding database', error: error.message });
    }
});

// Serve index.html for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API available at http://localhost:${PORT}/api/pipes`);
});

