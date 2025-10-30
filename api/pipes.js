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

pipeSchema.index({ type: 1, nominalSize: 1 });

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

    try {
        await connectToDatabase();

        // GET all pipes
        if (req.method === 'GET') {
            const pipes = await Pipe.find().sort({ type: 1, nominalSize: 1 });
            return res.status(200).json(pipes);
        }

        // POST new pipe (requires admin authentication)
        if (req.method === 'POST') {
            if (!adminAuth(req)) {
                return res.status(401).json({ message: 'Authentication required' });
            }
            
            const pipe = new Pipe(req.body);
            await pipe.save();
            return res.status(201).json(pipe);
        }

        res.status(405).json({ message: 'Method not allowed' });
    } catch (error) {
        console.error('Database error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

