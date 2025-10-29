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

// Main handler
module.exports = async (req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await connectToDatabase();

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

