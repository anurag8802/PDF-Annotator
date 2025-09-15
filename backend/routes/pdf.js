const fs = require('fs');
const util = require('util');
const pdfParse = require('pdf-parse');

const extractTextFromPDF = async (filePath) => {
    const dataBuffer = await fs.promises.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
};

// In your upload route handler
router.post('/upload', auth, upload.single('pdf'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ error: 'No PDF file uploaded' });
        }

        // Extract text from the PDF
        const pdfText = await extractTextFromPDF(file.path);

        const pdf = new PDF({
            uuid: uuidv4(),
            filename: file.originalname,
            userId: req.user.id,
            content: pdfText // Store the extracted text
        });

        await pdf.save();
        res.json({ message: 'PDF uploaded successfully', pdf });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Failed to upload PDF' });
    }
});