const mongoose = require('mongoose');

const pipeSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        trim: true
    },
    nominalSize: {
        type: Number,
        required: true
    },
    id: {
        type: Number,
        required: true
    },
    od: {
        type: Number,
        required: true
    },
    wallThickness: {
        type: Number,
        required: true
    },
    holeSize: {
        type: Number,
        required: true
    },
    notes: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Create indexes for faster queries
pipeSchema.index({ type: 1, nominalSize: 1 });

module.exports = mongoose.model('Pipe', pipeSchema);

