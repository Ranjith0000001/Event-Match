import { useState, useEffect } from 'react'
import {
    Box,
    Typography,
    Paper,
    TextField,
    Button,
    Grid,
    Chip,
    Alert,
    CircularProgress,
    Fade,
    Grow,
} from '@mui/material'
import { useAuth } from '../context/AuthContext'
import axiosInstance from '../utils/axios'

function VendorProfile() {
    const { user } = useAuth()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [profile, setProfile] = useState({
        businessName: '',
        eventTypes: '',
        themesSupported: '',
        location: '',
        minimumBudget: '',
        maximumBudget: '',
        availableDates: '',
        averageRating: '',
        averageResponseTime: '',
        status: 'ACTIVE',
        verificationStatus: 'PENDING',
    })

    useEffect(() => {
        fetchVendorProfile()
    }, [])

    const fetchVendorProfile = async () => {
        try {
            const response = await axiosInstance.get('/vendor-profile/my-profile')
            if (response.data.success && response.data.data) {
                setProfile(response.data.data)
            }
        } catch (err) {
            console.error('Error fetching vendor profile:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value,
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        setError('')
        setSuccess('')

        try {
            const response = await axiosInstance.put('/vendor-profile/my-profile', profile)
            if (response.data.success) {
                setSuccess('Profile updated successfully')
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update profile')
        } finally {
            setSaving(false)
        }
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'VERIFIED':
                return { bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', text: 'white' }
            case 'REJECTED':
                return { bg: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)', text: 'white' }
            default:
                return { bg: 'linear-gradient(135deg, #ffc107 0%, #ffb300 100%)', text: 'white' }
        }
    }

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <CircularProgress sx={{ color: '#6c63ff', size: 60 }} />
            </Box>
        )
    }

    const statusStyle = getStatusColor(profile.verificationStatus)

    return (
        <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
            <Fade in timeout={600}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                    <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{
                            color: '#1a1a2e',
                            fontSize: { xs: '1.75rem', sm: '2.5rem' },
                        }}
                    >
                        Vendor Profile
                    </Typography>
                    <Chip
                        label={profile.verificationStatus}
                        sx={{
                            background: statusStyle.bg,
                            color: statusStyle.text,
                            fontWeight: 700,
                            fontSize: '0.9rem',
                            py: 2.5,
                            px: 1,
                        }}
                    />
                </Box>
            </Fade>

            {error && (
                <Alert
                    severity="error"
                    sx={{
                        mb: 3,
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                        color: 'white',
                        fontWeight: 500,
                        '& .MuiAlert-icon': { color: 'white' },
                    }}
                >
                    {error}
                </Alert>
            )}

            {success && (
                <Alert
                    severity="success"
                    sx={{
                        mb: 3,
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                        color: 'white',
                        fontWeight: 500,
                        '& .MuiAlert-icon': { color: 'white' },
                    }}
                >
                    {success}
                </Alert>
            )}

            <Grow in timeout={800}>
                <Paper sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                    <Box component="form" onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Business Name"
                                    name="businessName"
                                    value={profile.businessName}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter your business name"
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
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Location"
                                    name="location"
                                    value={profile.location}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter your location"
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
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Event Types"
                                    name="eventTypes"
                                    value={profile.eventTypes}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., Wedding, Corporate, Birthday"
                                    helperText="Comma-separated event types you handle"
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
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Themes Supported"
                                    name="themesSupported"
                                    value={profile.themesSupported}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., Traditional, Modern, Rustic"
                                    helperText="Comma-separated themes you offer"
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
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Minimum Budget (₹)"
                                    name="minimumBudget"
                                    value={profile.minimumBudget}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., 50000"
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
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Maximum Budget (₹)"
                                    name="maximumBudget"
                                    value={profile.maximumBudget}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., 500000"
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
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Available Dates"
                                    name="availableDates"
                                    value={profile.availableDates}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., Weekends, All days, Specific dates"
                                    helperText="Your availability for events"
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
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Average Rating"
                                    name="averageRating"
                                    value={profile.averageRating}
                                    onChange={handleChange}
                                    placeholder="e.g., 4.5"
                                    helperText="Your average customer rating"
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
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Average Response Time"
                                    name="averageResponseTime"
                                    value={profile.averageResponseTime}
                                    onChange={handleChange}
                                    placeholder="e.g., 2 hours, 1 day"
                                    helperText="How quickly you respond to inquiries"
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
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    disabled={saving}
                                    sx={{
                                        mt: 2,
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
                                    {saving ? 'Saving...' : 'Update Profile'}
                                </Button>
                            </Grid>
                        </Grid>
                    </Box>
                </Paper>
            </Grow>
        </Box>
    )
}

export default VendorProfile