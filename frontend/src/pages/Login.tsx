import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    Typography,
    TextField,
    Button,
    Box,
    Link,
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';

export const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await login(formData.email, formData.password);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message || 'Failed to login');
        }
    };

    return (
        <Box 
            sx={{
                display: 'flex',
                minHeight: '100vh',
                width: '100%'
            }}
        >
            {/* Left side - Login Form */}
            <Box
                sx={{
                    flex: '0 0 50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 4,
                    background: '#fff'
                }}
            >
                <Box
                    sx={{
                        maxWidth: '400px',
                        width: '100%'
                    }}
                >
                    <Typography 
                        component="h1" 
                        variant="h3" 
                        sx={{
                            mb: 1,
                            fontWeight: 800,
                            background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            color: 'transparent'
                        }}
                    >
                        Welcome Back
                    </Typography>
                    <Typography 
                        variant="subtitle1" 
                        sx={{ 
                            mb: 4,
                            color: 'text.secondary',
                            fontSize: '1.1rem'
                        }}
                    >
                        Sign in to continue to your PDF workspace
                    </Typography>
                    
                    <Box component="form" onSubmit={handleSubmit}>
                        {error && (
                            <Typography color="error" sx={{ mb: 2 }}>
                                {error}
                            </Typography>
                        )}
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label="Email Address"
                            name="email"
                            autoComplete="email"
                            autoFocus
                            value={formData.email}
                            onChange={handleInputChange}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    '&:hover fieldset': {
                                        borderColor: '#1976d2',
                                    },
                                },
                            }}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="password"
                            label="Password"
                            type="password"
                            id="password"
                            autoComplete="current-password"
                            value={formData.password}
                            onChange={handleInputChange}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    '&:hover fieldset': {
                                        borderColor: '#1976d2',
                                    },
                                },
                            }}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{ 
                                mt: 4, 
                                mb: 3,
                                py: 1.5,
                                background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
                                fontSize: '1.1rem',
                                fontWeight: 'medium',
                                textTransform: 'none',
                                boxShadow: '0 4px 20px 0 rgba(61, 71, 82, 0.1), 0 0 0 0.5px rgba(0, 0, 0, 0.08)',
                                '&:hover': {
                                    background: 'linear-gradient(45deg, #1565c0, #1976d2)',
                                    transform: 'translateY(-1px)',
                                    boxShadow: '0 6px 25px 0 rgba(61, 71, 82, 0.15), 0 0 0 0.5px rgba(0, 0, 0, 0.08)'
                                }
                            }}
                        >
                            Sign In
                        </Button>
                        <Box sx={{ 
                            textAlign: 'center',
                            mt: 2
                        }}>
                            <Link 
                                href="/register" 
                                sx={{
                                    textDecoration: 'none',
                                    color: '#1976d2',
                                    fontWeight: 500,
                                    '&:hover': {
                                        color: '#1565c0',
                                        textDecoration: 'underline'
                                    }
                                }}
                            >
                                Don't have an account? Sign Up
                            </Link>
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* Right side - Decorative Section */}
            <Box
                sx={{
                    flex: '0 0 50%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                    color: 'white',
                    p: 8,
                    position: 'relative',
                    overflow: 'hidden'
                }}
            >
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        opacity: 0.1,
                        background: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
                    }}
                />
                <DescriptionIcon sx={{ fontSize: 80, mb: 4 }} />
                <Typography variant="h4" sx={{ mb: 2, fontWeight: 700, textAlign: 'center' }}>
                    PDF Annotator
                </Typography>
                <Typography variant="h6" sx={{ textAlign: 'center', maxWidth: '400px', lineHeight: 1.6 }}>
                    A powerful tool to manage, view and annotate your PDF documents with ease
                </Typography>
            </Box>
        </Box>
    );
};
