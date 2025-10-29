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

    const { id } = req.query;

    try {
        await connectToDatabase();

        // GET single pipe
        if (req.method === 'GET') {
            const pipe = await Pipe.findById(id);
            if (!pipe) {
                return res.status(404).json({ message: 'Pipe not found' });
            }
            return res.status(200).json(pipe);
        }

        // PUT update pipe
        if (req.method === 'PUT') {
            const pipe = await Pipe.findByIdAndUpdate(id, req.body, { 
                new: true, 
                runValidators: true 
            });
            if (!pipe) {
                return res.status(404).json({ message: 'Pipe not found' });
            }
            return res.status(200).json(pipe);
        }

        // DELETE pipe
        if (req.method === 'DELETE') {
            const pipe = await Pipe.findByIdAndDelete(id);
            if (!pipe) {
                return res.status(404).json({ message: 'Pipe not found' });
            }
            return res.status(200).json({ message: 'Pipe deleted successfully', pipe });
        }

        res.status(405).json({ message: 'Method not allowed' });
    } catch (error) {
        console.error('Database error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

