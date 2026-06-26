import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
    Box,
    Card,
    CardContent,
    TextField,
    Button,
    Typography,
    Alert,
    InputAdornment,
    IconButton,
    Link,
    ToggleButtonGroup,
    ToggleButton,
    Divider,
    Fade,
    Zoom,
} from '@mui/material'
import { Visibility, VisibilityOff, Email, Lock, Person, Phone, Storefront, Person as PersonIcon } from '@mui/icons-material'

function Login() {
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [apiError, setApiError] = useState('')
    const [isRegisterMode, setIsRegisterMode] = useState(false)
    const [userType, setUserType] = useState('USER')
    const { login, register, loading, error, clearError } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const {
        register: registerForm,
        handleSubmit,
        watch,
        formState: { errors },
        reset,
    } = useForm({
        defaultValues: {
            name: '',
            email: '',
            phone: '',
            password: '',
            confirmPassword: '',
        },
    })

    const password = watch('password')
    const from = location.state?.from?.pathname || '/dashboard'

    const onSubmit = async (data) => {
        setApiError('')
        clearError()

        try {
            if (isRegisterMode) {
                if (data.password !== data.confirmPassword) {
                    setApiError('Passwords do not match')
                    return
                }
                await register({
                    name: data.name,
                    email: data.email,
                    phone: data.phone,
                    password: data.password,
                    userType: userType,
                })
                navigate(from, { replace: true })
            } else {
                await login({ email: data.email, password: data.password })
                navigate(from, { replace: true })
            }
        } catch (err) {
            setApiError(err.response?.data?.error || (isRegisterMode ? 'Registration failed' : 'Login failed'))
        }
    }

    const toggleMode = () => {
        setIsRegisterMode(!isRegisterMode)
        setApiError('')
        clearError()
        reset()
    }

    const handleUserTypeChange = (event, newUserType) => {
        if (newUserType !== null) {
            setUserType(newUserType)
        }
    }

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: 2,
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: '-50%',
                    left: '-50%',
                    width: '200%',
                    height: '200%',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)',
                    backgroundSize: '50px 50px',
                    animation: 'float 20s linear infinite',
                    '@keyframes float': {
                        '0%': { transform: 'translate(0, 0) rotate(0deg)' },
                        '100%': { transform: 'translate(50px, 50px) rotate(360deg)' },
                    },
                },
            }}
        >
            <Zoom in timeout={800}>
                <Card
                    sx={{
                        width: '100%',
                        maxWidth: 480,
                        boxShadow: '0 25px 80px rgba(0,0,0,0.4)',
                        borderRadius: 4,
                        position: 'relative',
                        zIndex: 1,
                        background: 'rgba(255, 255, 255, 0.98)',
                        backdropFilter: 'blur(20px)',
                    }}
                >
                    <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
                        <Fade in timeout={1000}>
                            <Box sx={{ textAlign: 'center', mb: 4 }}>
                                <Typography
                                    variant="h3"
                                    fontWeight={800}
                                    sx={{
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        backgroundClip: 'text',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        mb: 1,
                                        fontSize: { xs: '2rem', sm: '2.5rem' },
                                        letterSpacing: '-0.5px',
                                    }}
                                >
                                    Event Match
                                </Typography>
                                <Typography
                                    variant="body1"
                                    sx={{
                                        color: '#64748b',
                                        fontWeight: 500,
                                        fontSize: '1rem',
                                    }}
                                >
                                    {isRegisterMode ? 'Create your account' : 'Smart Matching, Perfect Events'}
                                </Typography>
                            </Box>
                        </Fade>

                        {(apiError || error) && (
                            <Fade in>
                                <Alert
                                    severity="error"
                                    sx={{
                                        mb: 3,
                                        borderRadius: 2,
                                        background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                                        color: 'white',
                                        fontWeight: 500,
                                        '& .MuiAlert-icon': {
                                            color: 'white',
                                        },
                                    }}
                                >
                                    {apiError || error}
                                </Alert>
                            </Fade>
                        )}

                        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                            {isRegisterMode && (
                                <Fade in timeout={600}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        <TextField
                                            fullWidth
                                            label="Full Name"
                                            type="text"
                                            error={!!errors.name}
                                            helperText={errors.name?.message}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <Person sx={{ color: '#667eea' }} />
                                                    </InputAdornment>
                                                ),
                                            }}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    borderRadius: 2,
                                                    transition: 'all 0.3s ease',
                                                    '&:hover fieldset': {
                                                        borderColor: '#667eea',
                                                        borderWidth: 2,
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: '#667eea',
                                                        borderWidth: 2,
                                                    },
                                                },
                                                '& .MuiInputLabel-root': {
                                                    fontWeight: 500,
                                                    '&.Mui-focused': {
                                                        color: '#667eea',
                                                        fontWeight: 600,
                                                    },
                                                },
                                            }}
                                            {...registerForm('name', {
                                                required: 'Name is required',
                                                minLength: {
                                                    value: 2,
                                                    message: 'Name must be at least 2 characters',
                                                },
                                            })}
                                        />

                                        <TextField
                                            fullWidth
                                            label="Phone Number"
                                            type="tel"
                                            error={!!errors.phone}
                                            helperText={errors.phone?.message}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <Phone sx={{ color: '#667eea' }} />
                                                    </InputAdornment>
                                                ),
                                            }}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    borderRadius: 2,
                                                    transition: 'all 0.3s ease',
                                                    '&:hover fieldset': {
                                                        borderColor: '#667eea',
                                                        borderWidth: 2,
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: '#667eea',
                                                        borderWidth: 2,
                                                    },
                                                },
                                                '& .MuiInputLabel-root': {
                                                    fontWeight: 500,
                                                    '&.Mui-focused': {
                                                        color: '#667eea',
                                                        fontWeight: 600,
                                                    },
                                                },
                                            }}
                                            {...registerForm('phone', {
                                                required: 'Phone number is required',
                                                minLength: {
                                                    value: 10,
                                                    message: 'Phone number must be at least 10 digits',
                                                },
                                                pattern: {
                                                    value: /^[0-9+\-\s()]*$/,
                                                    message: 'Invalid phone number',
                                                },
                                            })}
                                        />

                                        <Box sx={{ mt: 2, mb: 1 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{ mb: 1.5, fontWeight: 600, color: '#1a1a2e' }}
                                            >
                                                Register As
                                            </Typography>
                                            <ToggleButtonGroup
                                                value={userType}
                                                exclusive
                                                onChange={handleUserTypeChange}
                                                fullWidth
                                                sx={{
                                                    '& .MuiToggleButton-root': {
                                                        py: 1.5,
                                                        borderRadius: '12px !important',
                                                        border: '2px solid #e2e8f0',
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            borderColor: '#667eea',
                                                            backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                                        },
                                                        '&.Mui-selected': {
                                                            borderColor: '#667eea',
                                                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                                            color: '#667eea',
                                                            '&:hover': {
                                                                backgroundColor: 'rgba(102, 126, 234, 0.15)',
                                                            },
                                                        },
                                                    },
                                                }}
                                            >
                                                <ToggleButton value="USER" sx={{ mr: 1 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <PersonIcon sx={{ fontSize: 20 }} />
                                                        <Typography variant="body2" fontWeight={600}>
                                                            User
                                                        </Typography>
                                                    </Box>
                                                </ToggleButton>
                                                <ToggleButton value="VENDOR" sx={{ ml: 1 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Storefront sx={{ fontSize: 20 }} />
                                                        <Typography variant="body2" fontWeight={600}>
                                                            Vendor
                                                        </Typography>
                                                    </Box>
                                                </ToggleButton>
                                            </ToggleButtonGroup>
                                        </Box>
                                    </Box>
                                </Fade>
                            )}

                            <TextField
                                fullWidth
                                label="Email Address"
                                type="email"
                                error={!!errors.email}
                                helperText={errors.email?.message}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Email sx={{ color: '#667eea' }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    mt: 2,
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                        transition: 'all 0.3s ease',
                                        '&:hover fieldset': {
                                            borderColor: '#667eea',
                                            borderWidth: 2,
                                        },
                                        '&.Mui-focused fieldset': {
                                            borderColor: '#667eea',
                                            borderWidth: 2,
                                        },
                                    },
                                    '& .MuiInputLabel-root': {
                                        fontWeight: 500,
                                        '&.Mui-focused': {
                                            color: '#667eea',
                                            fontWeight: 600,
                                        },
                                    },
                                }}
                                {...registerForm('email', {
                                    required: 'Email is required',
                                    pattern: {
                                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                        message: 'Invalid email address',
                                    },
                                })}
                            />

                            <TextField
                                fullWidth
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                error={!!errors.password}
                                helperText={errors.password?.message}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Lock sx={{ color: '#667eea' }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() => setShowPassword(!showPassword)}
                                                edge="end"
                                                sx={{
                                                    color: '#667eea',
                                                    transition: 'all 0.2s ease',
                                                    '&:hover': {
                                                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                                    },
                                                }}
                                            >
                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    mt: 2,
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                        transition: 'all 0.3s ease',
                                        '&:hover fieldset': {
                                            borderColor: '#667eea',
                                            borderWidth: 2,
                                        },
                                        '&.Mui-focused fieldset': {
                                            borderColor: '#667eea',
                                            borderWidth: 2,
                                        },
                                    },
                                    '& .MuiInputLabel-root': {
                                        fontWeight: 500,
                                        '&.Mui-focused': {
                                            color: '#667eea',
                                            fontWeight: 600,
                                        },
                                    },
                                }}
                                {...registerForm('password', {
                                    required: 'Password is required',
                                    minLength: {
                                        value: 6,
                                        message: 'Password must be at least 6 characters',
                                    },
                                })}
                            />

                            {isRegisterMode && (
                                <Fade in timeout={600}>
                                    <TextField
                                        fullWidth
                                        label="Confirm Password"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        error={!!errors.confirmPassword}
                                        helperText={errors.confirmPassword?.message}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Lock sx={{ color: '#667eea' }} />
                                                </InputAdornment>
                                            ),
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                        edge="end"
                                                        sx={{
                                                            color: '#667eea',
                                                            transition: 'all 0.2s ease',
                                                            '&:hover': {
                                                                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                                            },
                                                        }}
                                                    >
                                                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        }}
                                        sx={{
                                            mt: 2,
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2,
                                                transition: 'all 0.3s ease',
                                                '&:hover fieldset': {
                                                    borderColor: '#667eea',
                                                    borderWidth: 2,
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#667eea',
                                                    borderWidth: 2,
                                                },
                                            },
                                            '& .MuiInputLabel-root': {
                                                fontWeight: 500,
                                                '&.Mui-focused': {
                                                    color: '#667eea',
                                                    fontWeight: 600,
                                                },
                                            },
                                        }}
                                        {...registerForm('confirmPassword', {
                                            required: 'Please confirm your password',
                                            validate: (value) => value === password || 'Passwords do not match',
                                        })}
                                    />
                                </Fade>
                            )}

                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                size="large"
                                disabled={loading}
                                sx={{
                                    mt: 3,
                                    mb: 2,
                                    py: 1.5,
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontSize: '1rem',
                                    fontWeight: 600,
                                    letterSpacing: '0.5px',
                                    boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #5a67d8 0%, #6b46a1 100%)',
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 10px 25px rgba(102, 126, 234, 0.5)',
                                    },
                                    '&:active': {
                                        transform: 'translateY(0)',
                                    },
                                    transition: 'all 0.3s ease',
                                }}
                            >
                                {loading
                                    ? (isRegisterMode ? 'Creating Account...' : 'Signing in...')
                                    : (isRegisterMode ? 'Create Account' : 'Sign In')
                                }
                            </Button>

                            <Divider sx={{ my: 2 }}>
                                <Typography variant="body2" color="textSecondary" fontWeight={500}>
                                    OR
                                </Typography>
                            </Divider>

                            <Box sx={{ textAlign: 'center' }}>
                                {isRegisterMode ? (
                                    <Typography variant="body2" color="textSecondary" fontWeight={500}>
                                        Already have an account?{' '}
                                        <Link
                                            component="button"
                                            type="button"
                                            onClick={toggleMode}
                                            sx={{
                                                color: '#667eea',
                                                fontWeight: 700,
                                                textDecoration: 'none',
                                                fontSize: '0.95rem',
                                                '&:hover': {
                                                    textDecoration: 'underline',
                                                    color: '#5a67d8',
                                                },
                                            }}
                                        >
                                            Sign In
                                        </Link>
                                    </Typography>
                                ) : (
                                    <Typography variant="body2" color="textSecondary" fontWeight={500}>
                                        Don't have an account?{' '}
                                        <Link
                                            component="button"
                                            type="button"
                                            onClick={toggleMode}
                                            sx={{
                                                color: '#667eea',
                                                fontWeight: 700,
                                                textDecoration: 'none',
                                                fontSize: '0.95rem',
                                                '&:hover': {
                                                    textDecoration: 'underline',
                                                    color: '#5a67d8',
                                                },
                                            }}
                                        >
                                            Register here
                                        </Link>
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            </Zoom>
        </Box>
    )
}

export default Login