const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const PDF = require('../models/pdf');
const Highlight = require('../models/highlight');

router.get('/', auth, async (req, res) => {
    try {
        const { q } = req.query;
        const userId = req.user.userId;

        if (!q) {
            return res.status(400).json({ error: 'Search query is required' });
        }

        // Search in PDF metadata
        const pdfResults = await PDF.find({
            userId,
            $or: [
                { originalName: { $regex: q, $options: 'i' } },
                { filename: { $regex: q, $options: 'i' } }
            ]
        }).select('uuid originalName uploadedAt');

        // Search in annotations
        const highlightResults = await Highlight.find({
            userId,
            $or: [
                { text: { $regex: q, $options: 'i' } },
                { notes: { $regex: q, $options: 'i' } },
                { tags: { $elemMatch: { $regex: q, $options: 'i' } } }
            ]
        }).select('pdfUuid');

        // Merge results
        const annotatedPdfUuids = [...new Set(highlightResults.map(h => h.pdfUuid))];
        const annotatedPdfs = await PDF.find({ uuid: { $in: annotatedPdfUuids }, userId }).select('uuid originalName uploadedAt');
        const uniqueMap = new Map();
        [...pdfResults, ...annotatedPdfs].forEach(p => uniqueMap.set(p.uuid, p));
        const uniquePdfs = Array.from(uniqueMap.values());

        res.json({
            results: uniquePdfs.map(pdf => ({
                uuid: pdf.uuid,
                filename: pdf.originalName,
                uploadedAt: pdf.uploadedAt,
                matchType: pdfResults.find(p => p.uuid === pdf.uuid) ? 'content' : 'annotation'
            }))
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Failed to perform search' });
    }
});

module.exports = router;