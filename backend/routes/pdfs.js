const express = require('express');
const router = express.Router();
const fs = require('fs');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const PDF = require('../models/pdf');
const Highlight = require('../models/highlight');

// Upload PDF
router.post('/upload', auth, upload.single('pdf'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No PDF file uploaded' });
        }

        const pdfData = new PDF({
            uuid: req.fileUuid,
            filename: req.file.filename,
            originalName: req.file.originalname,
            filePath: req.file.path,
            userId: req.user.userId
        });

        await pdfData.save();

        res.json({
            message: 'PDF uploaded successfully',
            pdf: {
                uuid: pdfData.uuid,
                filename: pdfData.originalName,
                uploadedAt: pdfData.uploadedAt
            }
        });
    } catch (error) {
        console.error('Upload error:', error);
        // Clean up file if database save failed
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ error: 'Failed to upload PDF' });
    }
});

// Get user's PDF list
router.get('/list', auth, async (req, res) => {
    try {
        const pdfs = await PDF.find({ userId: req.user.userId })
            .select('uuid originalName uploadedAt')
            .sort({ uploadedAt: -1 });

        res.json({
            pdfs: pdfs.map((p) => ({
                uuid: p.uuid,
                filename: p.originalName,
                uploadedAt: p.uploadedAt
            }))
        });
    } catch (error) {
        console.error('List PDFs error:', error);
        res.status(500).json({ error: 'Failed to fetch PDFs' });
    }
});

// Get specific PDF
router.get('/:uuid', auth, async (req, res) => {
    try {
        const pdf = await PDF.findOne({ 
            uuid: req.params.uuid, 
            userId: req.user.userId 
        });

        if (!pdf) {
            return res.status(404).json({ error: 'PDF not found' });
        }

        // Send the actual PDF file
        if (!fs.existsSync(pdf.filePath)) {
            return res.status(404).json({ error: 'PDF file not found' });
        }

        // Set CORS headers
        res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
        res.setHeader('Access-Control-Allow-Methods', 'GET');
        res.setHeader('Access-Control-Allow-Headers', 'Authorization');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${pdf.originalName}"`);
        
        // Stream the file
        const fileStream = fs.createReadStream(pdf.filePath);
        fileStream.on('error', (error) => {
            console.error('Error streaming PDF:', error);
            if (!res.headersSent) {
                res.status(500).json({ error: 'Error streaming PDF file' });
            }
        });
        fileStream.pipe(res);
    } catch (error) {
        console.error('Get PDF error:', error);
        res.status(500).json({ error: 'Failed to fetch PDF' });
    }
});

// Delete PDF
router.delete('/:uuid', auth, async (req, res) => {
    try {
        const pdf = await PDF.findOne({ 
            uuid: req.params.uuid, 
            userId: req.user.userId 
        });

        if (!pdf) {
            return res.status(404).json({ error: 'PDF not found' });
        }

        // Delete file from filesystem
        if (fs.existsSync(pdf.filePath)) {
            fs.unlinkSync(pdf.filePath);
        }

        // Delete highlights associated with this PDF
        await Highlight.deleteMany({ 
            pdfUuid: req.params.uuid, 
            userId: req.user.userId 
        });

        // Delete PDF record from database
        await PDF.deleteOne({ _id: pdf._id });

        res.json({ message: 'PDF deleted successfully' });
    } catch (error) {
        console.error('Delete PDF error:', error);
        res.status(500).json({ error: 'Failed to delete PDF' });
    }
});

// Rename PDF
router.put('/:uuid', auth, async (req, res) => {
    try {
        const { filename } = req.body;
        
        if (!filename) {
            return res.status(400).json({ error: 'Filename is required' });
        }

        const pdf = await PDF.findOne({ 
            uuid: req.params.uuid, 
            userId: req.user.userId 
        });

        if (!pdf) {
            return res.status(404).json({ error: 'PDF not found' });
        }

        pdf.originalName = filename;
        await pdf.save();

        res.json({ 
            message: 'PDF renamed successfully',
            pdf: {
                uuid: pdf.uuid,
                filename: pdf.originalName,
                uploadedAt: pdf.uploadedAt
            }
        });
    } catch (error) {
        console.error('Rename PDF error:', error);
        res.status(500).json({ error: 'Failed to rename PDF' });
    }
});

module.exports = router;
