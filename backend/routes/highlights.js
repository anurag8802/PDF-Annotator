const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const PDF = require('../models/pdf');
const Highlight = require('../models/highlight');

// Create highlight
router.post('/', auth, async (req, res) => {
    try {
        const { pdfUuid, pageNumber, text, position, color, notes, tags } = req.body;

        // Validate input
        if (!pdfUuid || pageNumber === undefined || !text || !position) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Verify PDF belongs to user
        const pdf = await PDF.findOne({ 
            uuid: pdfUuid, 
            userId: req.user.userId 
        });

        if (!pdf) {
            return res.status(404).json({ error: 'PDF not found' });
        }

        const highlight = new Highlight({
            pdfUuid,
            userId: req.user.userId,
            pageNumber,
            text,
            position,
            color: color || '#ffff00',
            notes: notes || '',
            tags: Array.isArray(tags) ? tags : []
        });

        await highlight.save();

        res.status(201).json({
            message: 'Highlight created successfully',
            highlight: {
                uuid: highlight.uuid,
                pdfUuid: highlight.pdfUuid,
                pageNumber: highlight.pageNumber,
                text: highlight.text,
                position: highlight.position,
                color: highlight.color,
                notes: highlight.notes,
                tags: highlight.tags,
                createdAt: highlight.createdAt
            }
        });
    } catch (error) {
        console.error('Create highlight error:', error);
        res.status(500).json({ error: 'Failed to create highlight' });
    }
});

// Get highlights for a PDF
router.get('/:pdfUuid', auth, async (req, res) => {
    try {
        const highlights = await Highlight.find({
            pdfUuid: req.params.pdfUuid,
            userId: req.user.userId
        }).sort({ createdAt: -1 });

        res.json({ highlights });
    } catch (error) {
        console.error('Get highlights error:', error);
        res.status(500).json({ error: 'Failed to fetch highlights' });
    }
});

// Update highlight
router.put('/:uuid', auth, async (req, res) => {
    try {
        const { text, color, position, notes, tags } = req.body;

        const highlight = await Highlight.findOne({
            uuid: req.params.uuid,
            userId: req.user.userId
        });

        if (!highlight) {
            return res.status(404).json({ error: 'Highlight not found' });
        }

        // Update fields if provided
        if (text) highlight.text = text;
        if (color) highlight.color = color;
        if (position) highlight.position = position;
        if (typeof notes === 'string') highlight.notes = notes;
        if (Array.isArray(tags)) highlight.tags = tags;

        await highlight.save();

        res.json({
            message: 'Highlight updated successfully',
            highlight
        });
    } catch (error) {
        console.error('Update highlight error:', error);
        res.status(500).json({ error: 'Failed to update highlight' });
    }
});

// Delete highlight
router.delete('/:uuid', auth, async (req, res) => {
    try {
        const result = await Highlight.deleteOne({
            uuid: req.params.uuid,
            userId: req.user.userId
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Highlight not found' });
        }

        res.json({ message: 'Highlight deleted successfully' });
    } catch (error) {
        console.error('Delete highlight error:', error);
        res.status(500).json({ error: 'Failed to delete highlight' });
    }
});

module.exports = router;
