import { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Button,
    Card,
    CardContent,
    CardActions,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Paper,
    Fade,
    Chip,
    InputAdornment,
} from '@mui/material';
import {
    Delete as DeleteIcon,
    Edit as EditIcon,
    Visibility as VisibilityIcon,
    Search as SearchIcon,
    Clear as ClearIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import type { PDF } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { NavBar } from '../components/NavBar';

export const Dashboard = () => {
    const [pdfs, setPdfs] = useState<PDF[]>([]);
    const [filteredPdfs, setFilteredPdfs] = useState<PDF[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [renameDialog, setRenameDialog] = useState(false);
    const [selectedPdf, setSelectedPdf] = useState<PDF | null>(null);
    const [newFileName, setNewFileName] = useState('');
    const navigate = useNavigate();
    useAuth();

    useEffect(() => {
        fetchPdfs();
    }, []);

    const fetchPdfs = async () => {
        try {
            const response = await axios.get('http://localhost:3001/api/pdf/list');
            const pdfsData = response.data.pdfs;
            setPdfs(pdfsData);
            setFilteredPdfs(pdfsData);
        } catch (error) {
            console.error('Error fetching PDFs:', error);
            setError('Failed to fetch PDFs');
        }
    };

    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        if (!query.trim()) {
            setFilteredPdfs(pdfs);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://localhost:3001/api/pdf/search?q=${encodeURIComponent(query)}` , {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setFilteredPdfs(response.data.results);
        } catch (error) {
            console.error('Search error:', error);
            setError('Failed to search PDFs');
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            setSelectedFile(event.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append('pdf', selectedFile);

        setLoading(true);
        setError('');

        try {
            await axios.post('http://localhost:3001/api/pdf/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setSelectedFile(null);
            fetchPdfs();
        } catch (error: any) {
            console.error('Upload error:', error);
            setError(error.response?.data?.error || 'Failed to upload PDF');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (uuid: string) => {
        try {
            await axios.delete(`http://localhost:3001/api/pdf/${uuid}`);
            fetchPdfs();
        } catch (error) {
            console.error('Delete error:', error);
            setError('Failed to delete PDF');
        }
    };

    const handleRename = (pdf: PDF) => {
        setSelectedPdf(pdf);
        setNewFileName(pdf.filename);
        setRenameDialog(true);
    };

    const handleRenameConfirm = async () => {
        if (!selectedPdf || !newFileName) return;

        try {
            await axios.put(`http://localhost:3001/api/pdf/${selectedPdf.uuid}`, {
                filename: newFileName,
            });
            fetchPdfs();
            setRenameDialog(false);
        } catch (error) {
            console.error('Rename error:', error);
            setError('Failed to rename PDF');
        }
    };

    const handleView = (pdf: PDF) => {
        navigate(`/pdf/${pdf.uuid}`);
    };

    return (
        <>
            <NavBar />
            <Box
                sx={{
                    minHeight: 'calc(100vh - 64px)',
                    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                    py: 4
                }}
            >
                <Container maxWidth="lg" sx={{ 
                    mx: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 3
                }}>
                    <Paper 
                    elevation={3} 
                    sx={{ 
                        p: 4,
                        background: '#ffffff',
                        borderRadius: 2,
                        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.1)'
                    }}
                >
                    <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        mb: 3
                    }}>
                        <Typography 
                            variant="h4" 
                            component="h1"
                            sx={{ 
                                fontWeight: 'bold',
                                background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                color: 'transparent'
                            }}
                        >
                            My PDF Library
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                            <TextField
                                placeholder="Search PDFs or annotations"
                                size="small"
                                value={searchQuery}
                                onChange={(e) => handleSearch(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon />
                                        </InputAdornment>
                                    ),
                                    endAdornment: searchQuery ? (
                                        <InputAdornment position="end">
                                            <IconButton aria-label="clear search" onClick={() => handleSearch('')}>
                                                <ClearIcon />
                                            </IconButton>
                                        </InputAdornment>
                                    ) : undefined
                                }}
                                sx={{ minWidth: 280 }}
                            />
                            <input
                                accept="application/pdf"
                                style={{ display: 'none' }}
                                id="upload-pdf"
                                type="file"
                                onChange={handleFileChange}
                            />
                            <label htmlFor="upload-pdf">
                                <Button
                                    variant="contained"
                                    component="span"
                                    disabled={loading}
                                    sx={{ 
                                        background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
                                        '&:hover': {
                                            background: 'linear-gradient(45deg, #1565c0, #1976d2)'
                                        }
                                    }}
                                >
                                    Select PDF
                                </Button>
                            </label>
                        </Box>
                    </Box>
                    
                    {selectedFile && (
                        <Fade in={true}>
                            <Box sx={{ 
                                mt: 2, 
                                p: 2, 
                                bgcolor: 'rgba(25, 118, 210, 0.08)',
                                borderRadius: 1,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2
                            }}>
                                <Typography variant="body1" sx={{ flex: 1 }}>
                                    Selected: {selectedFile.name}
                                </Typography>
                                <Button
                                    variant="contained"
                                    onClick={handleUpload}
                                    disabled={loading}
                                    sx={{ 
                                        background: 'linear-gradient(45deg, #2e7d32, #4caf50)',
                                        '&:hover': {
                                            background: 'linear-gradient(45deg, #1b5e20, #2e7d32)'
                                        }
                                    }}
                                >
                                    Upload
                                </Button>
                            </Box>
                        </Fade>
                    )}
                    
                    {error && (
                        <Typography color="error" sx={{ mt: 2 }}>
                            {error}
                        </Typography>
                    )}
                </Paper>

                <Paper
                    elevation={2}
                    sx={{
                        p: 3,
                        background: '#ffffff',
                        borderRadius: 2
                    }}
                >
                    <Box sx={{ 
                        display: 'grid', 
                        gap: 3, 
                        gridTemplateColumns: { 
                            xs: '1fr', 
                            sm: 'repeat(2, 1fr)', 
                            md: 'repeat(3, 1fr)' 
                        }
                    }}>
                    {filteredPdfs.map((pdf) => (
                        <Fade in={true} key={pdf.uuid}>
                            <Card sx={{ 
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                transition: 'transform 0.2s, box-shadow 0.2s',
                                '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: 4
                                }
                            }}>
                                <CardContent sx={{ flexGrow: 1 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                        <Typography variant="h6" noWrap title={pdf.filename} sx={{ flexShrink: 1 }}>
                                            {pdf.filename}
                                        </Typography>
                                        {pdf.matchType && (
                                            <Chip 
                                                label={pdf.matchType === 'content' ? 'Content match' : 'Annotation match'}
                                                size="small"
                                                color={pdf.matchType === 'content' ? 'primary' : 'secondary'}
                                                sx={{ ml: 'auto', flexShrink: 0 }}
                                            />
                                        )}
                                    </Box>
                                    <Typography
                                        variant="body2"
                                        color="textSecondary"
                                    >
                                        Uploaded:{' '}
                                        {new Date(pdf.uploadedAt).toLocaleDateString()}
                                    </Typography>
                                </CardContent>
                                <CardActions sx={{ justifyContent: 'flex-end', gap: 1 }}>
                                    <IconButton
                                        onClick={() => handleView(pdf)}
                                        color="primary"
                                        aria-label={`View ${pdf.filename}`}
                                        sx={{ 
                                            '&:hover': { 
                                                transform: 'scale(1.1)',
                                                color: '#1976d2'
                                            }
                                        }}
                                    >
                                        <VisibilityIcon />
                                    </IconButton>
                                    <IconButton
                                        onClick={() => handleRename(pdf)}
                                        color="primary"
                                        aria-label={`Rename ${pdf.filename}`}
                                        sx={{ 
                                            '&:hover': { 
                                                transform: 'scale(1.1)',
                                                color: '#1976d2'
                                            }
                                        }}
                                    >
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton
                                        onClick={() => handleDelete(pdf.uuid)}
                                        color="error"
                                        aria-label={`Delete ${pdf.filename}`}
                                        sx={{ 
                                            '&:hover': { 
                                                transform: 'scale(1.1)',
                                                color: '#d32f2f'
                                            }
                                        }}
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </CardActions>
                            </Card>
                        </Fade>
                    ))}
                    </Box>
                </Paper>

                <Dialog 
                    open={renameDialog} 
                    onClose={() => setRenameDialog(false)}
                    PaperProps={{
                        sx: { borderRadius: 2 }
                    }}
                >
                    <DialogTitle>Rename PDF</DialogTitle>
                    <DialogContent>
                        <TextField
                            autoFocus
                            margin="dense"
                            label="New filename"
                            type="text"
                            fullWidth
                            value={newFileName}
                            onChange={(e) => setNewFileName(e.target.value)}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setRenameDialog(false)}>Cancel</Button>
                        <Button onClick={handleRenameConfirm} variant="contained">Save</Button>
                    </DialogActions>
                </Dialog>
                </Container>
            </Box>
        </>
    );
};
