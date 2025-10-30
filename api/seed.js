const mongoose = require('mongoose');

// MongoDB connection with caching for serverless
let cachedDb = null;

async function connectToDatabase() {
    if (cachedDb) {
        return cachedDb;
    }

    const connection = await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });

    cachedDb = connection;
    return connection;
}

// Pipe Schema
const pipeSchema = new mongoose.Schema({
    type: { type: String, required: true, trim: true },
    nominalSize: { type: Number, required: true },
    id: { type: Number, required: true },
    od: { type: Number, required: true },
    wallThickness: { type: Number, required: true },
    holeSize: { type: Number, required: true },
    notes: { type: String, default: '' }
}, { timestamps: true });

const Pipe = mongoose.models.Pipe || mongoose.model('Pipe', pipeSchema);

// Simple admin authentication middleware
const adminAuth = (req) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return false;
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    try {
        // Decode the token to get credentials
        const decoded = Buffer.from(token, 'base64').toString('utf-8');
        const [username, password] = decoded.split(':');
        
        // Simple validation - in production, you'd check against a database
        const defaultToken = Buffer.from('admin:lindsay2024').toString('base64');
        
        return token === defaultToken || (username && password && username.length >= 3 && password.length >= 6);
    } catch (error) {
        return false;
    }
};

// Main handler
module.exports = async (req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await connectToDatabase();

        // Check admin authentication for POST requests
        if (!adminAuth(req)) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const count = await Pipe.countDocuments();
        if (count > 0) {
            return res.status(200).json({ message: 'Database already seeded', count });
        }

        const pipes = req.body;
        await Pipe.insertMany(pipes);
        
        res.status(200).json({ 
            message: 'Database seeded successfully', 
            count: pipes.length 
        });
    } catch (error) {
        console.error('Seed error:', error);
        res.status(500).json({ message: 'Error seeding database', error: error.message });
    }
};

