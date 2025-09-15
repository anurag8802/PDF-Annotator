import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Typography, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Chip, Stack, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import axios from 'axios';
import { NavBar } from '../components/NavBar';

export const PDFViewer = () => {
    const { uuid } = useParams();
    useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [pdfData, setPdfData] = useState<string | null>(null);
    const [title, setTitle] = useState('');
    const [notes, setNotes] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState('');
    const [highlightDialogOpen, setHighlightDialogOpen] = useState(false);

    // Get the authentication token
    const token = localStorage.getItem('token');

    useEffect(() => {
        let isMounted = true;
        let objectUrl: string | null = null;

        const loadPdf = async () => {
            try {
                // Fetch the actual PDF stream
                const response = await fetch(`http://localhost:3001/api/pdf/${uuid}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (!response.ok) {
                    throw new Error('Failed to fetch PDF');
                }

                // Try to extract filename from Content-Disposition header
                const contentDisposition = response.headers.get('Content-Disposition') || response.headers.get('content-disposition');
                if (contentDisposition) {
                    const match = contentDisposition.match(/filename="?([^";]+)"?/i);
                    if (match && match[1]) {
                        setTitle(match[1]);
                    }
                }

                const blob = await response.blob();
                objectUrl = URL.createObjectURL(blob);
                
                if (isMounted) {
                    setPdfData(objectUrl);
                    setLoading(false);
                }
            } catch (error) {
                console.error('Error loading PDF:', error);
                if (isMounted) {
                    setError('Failed to load PDF');
                    setLoading(false);
                }
            }
        };

        loadPdf();

        // Cleanup function
        return () => {
            isMounted = false;
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [uuid, token]);

    const saveHighlightWithNotes = async () => {
        try {
            // Placeholder selection; integrate with real selection later
            const dummyPosition = { x: 10, y: 10, width: 100, height: 20 };
            await axios.post('http://localhost:3001/api/highlights', {
                pdfUuid: uuid,
                pageNumber: 1,
                text: 'selected text',
                position: dummyPosition,
                color: '#ffff00',
                notes,
                tags
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            setHighlightDialogOpen(false);
            setNotes('');
            setTags([]);
        } catch (err) {
            console.error('Failed to save highlight with notes/tags', err);
        }
    };

    // Update document title when PDF title changes
    useEffect(() => {
        if (title) {
            document.title = `${title} - PDF Annotator`;
        }
    }, [title]);

    return (
        <div style={{
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#f5f5f5'
        }}>
            <NavBar />

            <div style={{
                flex: 1,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                {loading && (
                    <CircularProgress />
                )}
                {error && (
                    <Typography color="error">{error}</Typography>
                )}
                {!loading && !error && pdfData && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Typography variant="h6" style={{ marginRight: 8 }}>{title}</Typography>
                            <IconButton size="small" onClick={() => setHighlightDialogOpen(true)} aria-label="Add note/tag to selection">
                                <EditIcon />
                            </IconButton>
                        </div>
                        <iframe 
                            src={pdfData}
                            style={{ 
                                width: '75vw',
                                height: '75vh',
                                border: 'none',
                                background: 'white',
                                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                                borderRadius: 8
                            }}
                            title="PDF Viewer"
                        />
                    </div>
                )}
            </div>
            <Dialog open={highlightDialogOpen} onClose={() => setHighlightDialogOpen(false)} fullWidth maxWidth="sm">
                <DialogTitle>Add notes and tags</DialogTitle>
                <DialogContent>
                    <TextField
                        label="Notes"
                        fullWidth
                        multiline
                        minRows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        margin="normal"
                    />
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1, flexWrap: 'wrap', gap: 1 }}>
                        {tags.map((t) => (
                            <Chip key={t} label={t} onDelete={() => setTags(tags.filter(x => x !== t))} />
                        ))}
                    </Stack>
                    <TextField
                        label="Add tag"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && tagInput.trim()) {
                                if (!tags.includes(tagInput.trim())) setTags([...tags, tagInput.trim()]);
                                setTagInput('');
                                e.preventDefault();
                            }
                        }}
                        fullWidth
                        margin="normal"
                        placeholder="Press Enter to add"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setHighlightDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={saveHighlightWithNotes}>Save</Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};
