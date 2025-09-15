const mongoose = require('mongoose');
const { getUuid } = require('../utils/uuid');

const highlightSchema = new mongoose.Schema({
    uuid: { 
        type: String, 
        required: true, 
        default:  getUuid
    },
    pdfUuid: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    pageNumber: { type: Number, required: true },
    text: { type: String, required: true },
    position: {
        x: { type: Number, required: true },
        y: { type: Number, required: true },
        width: { type: Number, required: true },
        height: { type: Number, required: true }
    },
    color: { type: String, default: '#ffff00' },
    notes: { type: String, default: '' },
    tags: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Highlight', highlightSchema);
