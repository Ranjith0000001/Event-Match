import { useState, useEffect } from 'react'
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Chip,
    IconButton,
    Breadcrumbs,
    Link,
    Alert,
    CircularProgress,
    Grow,
    Fade,
    Slide,
} from '@mui/material'
import { Add as AddIcon, ArrowBack as BackIcon, Edit as EditIcon, Search as SearchIcon, People as PeopleIcon, Star } from '@mui/icons-material'
import { eventRequirementAPI } from '../services/api'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axiosInstance from '../utils/axios'

function EventRequirement() {
    const navigate = useNavigate()
    const { user } = useAuth()
    const isAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN'
    const [eventRequirements, setEventRequirements] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedRequirement, setSelectedRequirement] = useState(null)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingRequirement, setEditingRequirement] = useState(null)
    const [invitations, setInvitations] = useState([])
    const [showInvitations, setShowInvitations] = useState(false)
    const [error, setError] = useState('')

    const [formData, setFormData] = useState({
        eventName: '',
        category: 'Wedding Decorator',
        location: '',
        guestCount: '',
        budget: '',
        theme: '',
        additionalNotes: '',
    })

    const categories = [
        'Wedding Decorator',
        'Corporate Event',
        'Birthday Party',
        'Conference',
        'Exhibition',
        'Concert',
        'Other'
    ]

    useEffect(() => {
        fetchEventRequirements()
    }, [])

    const fetchEventRequirements = async () => {
        try {
            const endpoint = isAdmin ? '/event-requirements' : '/event-requirements/my-requirements'
            const response = await axiosInstance.get(endpoint)
            setEventRequirements(response.data.data || [])
        } catch (error) {
            console.error('Error fetching event requirements:', error)
            setError(error.response?.data?.error || 'Failed to fetch event requirements')
        } finally {
            setLoading(false)
        }
    }

    const handleRowClick = (requirement) => {
        setSelectedRequirement(requirement)
    }

    const handleBack = () => {
        setSelectedRequirement(null)
        setShowInvitations(false)
    }

    const handleViewInvitations = async () => {
        if (!selectedRequirement) return
        try {
            const response = await axiosInstance.get(`/invitations/requirement/${selectedRequirement.id}`)
            if (response.data.success) {
                setInvitations(response.data.data)
                setShowInvitations(true)
            }
        } catch (err) {
            alert('Failed to load invitations')
        }
    }

    const handleOpenDialog = (requirement = null) => {
        if (requirement) {
            setEditingRequirement(requirement)
            setFormData({
                eventName: requirement.eventName,
                category: requirement.category,
                location: requirement.location,
                guestCount: requirement.guestCount.toString(),
                budget: requirement.budget,
                theme: requirement.theme,
                additionalNotes: requirement.additionalNotes || '',
            })
        } else {
            setEditingRequirement(null)
            setFormData({
                eventName: '',
                category: 'Wedding Decorator',
                location: '',
                guestCount: '',
                budget: '',
                theme: '',
                additionalNotes: '',
            })
        }
        setDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setDialogOpen(false)
        setEditingRequirement(null)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const data = {
                ...formData,
                guestCount: parseInt(formData.guestCount),
            }

            if (editingRequirement) {
                await eventRequirementAPI.update(editingRequirement.id, data)
            } else {
                await eventRequirementAPI.create(data)
            }

            handleCloseDialog()
            fetchEventRequirements()
        } catch (error) {
            console.error('Error saving event requirement:', error)
        }
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        })
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'APPROVED':
                return { bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', text: 'white' }
            case 'REJECTED':
                return { bg: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)', text: 'white' }
            default:
                return { bg: 'linear-gradient(135deg, #ffc107 0%, #ffb300 100%)', text: 'white' }
        }
    }

    // Detail View
    if (selectedRequirement) {
        const statusStyle = getStatusColor(selectedRequirement.status)
        return (
            <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
                <Fade in timeout={400}>
                    <Box>
                        <Breadcrumbs sx={{ mb: 2 }}>
                            <Link
                                component="button"
                                variant="body2"
                                onClick={handleBack}
                                sx={{
                                    textDecoration: 'none',
                                    color: '#667eea',
                                    fontWeight: 600,
                                    '&:hover': { textDecoration: 'underline' }
                                }}
                            >
                                Event Requirements
                            </Link>
                            <Typography variant="body2" color="textSecondary" fontWeight={500}>
                                {selectedRequirement.eventName}
                            </Typography>
                        </Breadcrumbs>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                            <Typography
                                variant="h3"
                                fontWeight={800}
                                sx={{
                                    color: '#1a1a2e',
                                    fontSize: { xs: '1.75rem', sm: '2.5rem' },
                                }}
                            >
                                Event Requirement Details
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                                <Button
                                    variant="contained"
                                    startIcon={<SearchIcon />}
                                    onClick={() => navigate(`/dashboard/matching-results/${selectedRequirement.id}`)}
                                    sx={{
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        borderRadius: 2,
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #5a67d8 0%, #6b46a1 100%)',
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 6px 16px rgba(102, 126, 234, 0.4)',
                                        },
                                        transition: 'all 0.3s ease',
                                    }}
                                >
                                    Find Vendor
                                </Button>
                                <Button
                                    variant="outlined"
                                    startIcon={<PeopleIcon />}
                                    onClick={handleViewInvitations}
                                    sx={{
                                        borderColor: '#667eea',
                                        color: '#667eea',
                                        borderRadius: 2,
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        borderWidth: 2,
                                        '&:hover': {
                                            borderWidth: 2,
                                            borderColor: '#5a67d8',
                                            background: 'rgba(102, 126, 234, 0.08)',
                                        },
                                    }}
                                >
                                    View Invitations ({invitations.length})
                                </Button>
                                <Button
                                    variant="outlined"
                                    startIcon={<BackIcon />}
                                    onClick={handleBack}
                                    sx={{
                                        borderColor: '#e2e8f0',
                                        color: '#64748b',
                                        borderRadius: 2,
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        borderWidth: 2,
                                        '&:hover': {
                                            borderWidth: 2,
                                            borderColor: '#cbd5e1',
                                            background: '#f8fafc',
                                        },
                                    }}
                                >
                                    Back to List
                                </Button>
                            </Box>
                        </Box>

                        <Grow in timeout={600}>
                            <Paper sx={{ p: 4, borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                    <Typography variant="h4" fontWeight={700} sx={{ color: '#1a1a2e' }}>
                                        {selectedRequirement.eventName}
                                    </Typography>
                                    <Chip
                                        label={selectedRequirement.status}
                                        sx={{
                                            background: statusStyle.bg,
                                            color: statusStyle.text,
                                            fontWeight: 700,
                                            fontSize: '0.85rem',
                                            py: 2.5,
                                        }}
                                    />
                                </Box>

                                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                                    {[
                                        { label: 'Category', value: selectedRequirement.category },
                                        { label: 'Location', value: selectedRequirement.location },
                                        { label: 'Guest Count', value: `${selectedRequirement.guestCount} Guests` },
                                        { label: 'Budget', value: selectedRequirement.budget },
                                        { label: 'Theme', value: selectedRequirement.theme, fullWidth: true },
                                        { label: 'Created By', value: selectedRequirement.createdBy?.name || 'N/A', fullWidth: false },
                                        { label: 'Created Date', value: new Date(selectedRequirement.createdAt).toLocaleDateString(), fullWidth: false },
                                    ].filter(item => item.value).map((item, index) => (
                                        <Box key={index} sx={item.fullWidth ? { gridColumn: { xs: '1fr', md: '1fr / -1' } } : {}}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                {item.label}
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e', fontSize: '1.05rem' }}>
                                                {item.value}
                                            </Typography>
                                        </Box>
                                    ))}
                                    {selectedRequirement.additionalNotes && (
                                        <Box sx={{ gridColumn: { xs: '1fr', md: '1fr / -1' } }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Additional Notes
                                            </Typography>
                                            <Typography variant="body1" fontWeight={500} sx={{ mt: 0.5, color: '#1a1a2e', fontSize: '1.05rem' }}>
                                                {selectedRequirement.additionalNotes}
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            </Paper>
                        </Grow>

                        {/* Invitations Section */}
                        {showInvitations && (
                            <Slide in direction="up" timeout={600}>
                                <Paper sx={{ p: 3, mt: 3, borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                                    <Typography variant="h5" fontWeight={700} sx={{ mb: 2, color: '#1a1a2e' }}>
                                        Sent Invitations ({invitations.length})
                                    </Typography>
                                    {invitations.length === 0 ? (
                                        <Alert severity="info" sx={{ borderRadius: 2 }}>
                                            No invitations sent yet. Click "Find Vendor" to find and invite vendors.
                                        </Alert>
                                    ) : (
                                        <TableContainer>
                                            <Table>
                                                <TableHead>
                                                    <TableRow sx={{ background: '#f8fafc' }}>
                                                        <TableCell sx={{ fontWeight: 700, color: '#1a1a2e' }}>Vendor Name</TableCell>
                                                        <TableCell sx={{ fontWeight: 700, color: '#1a1a2e' }}>Business Name</TableCell>
                                                        <TableCell sx={{ fontWeight: 700, color: '#1a1a2e' }}>Rating</TableCell>
                                                        <TableCell sx={{ fontWeight: 700, color: '#1a1a2e' }}>Status</TableCell>
                                                        <TableCell sx={{ fontWeight: 700, color: '#1a1a2e' }}>Sent Date</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {invitations.map((invitation) => (
                                                        <TableRow key={invitation.id} hover sx={{ transition: 'all 0.2s ease' }}>
                                                            <TableCell sx={{ color: '#667eea', fontWeight: 600 }}>
                                                                {invitation.vendor.name}
                                                            </TableCell>
                                                            <TableCell sx={{ fontWeight: 500 }}>
                                                                {invitation.vendor.vendorProfile?.businessName || 'N/A'}
                                                            </TableCell>
                                                            <TableCell>
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                                    <Star sx={{ fontSize: 18, color: '#ffc107' }} />
                                                                    <Typography variant="body2" fontWeight={600}>
                                                                        {invitation.vendor.vendorProfile?.averageRating || 'N/A'}
                                                                    </Typography>
                                                                </Box>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Chip
                                                                    label={invitation.status}
                                                                    sx={{
                                                                        background: invitation.status === 'ACCEPTED' ? 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' :
                                                                            invitation.status === 'REJECTED' ? 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)' :
                                                                                'linear-gradient(135deg, #ffc107 0%, #ffb300 100%)',
                                                                        color: 'white',
                                                                        fontWeight: 600,
                                                                    }}
                                                                    size="small"
                                                                />
                                                            </TableCell>
                                                            <TableCell sx={{ fontWeight: 500 }}>
                                                                {new Date(invitation.createdAt).toLocaleDateString()}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    )}
                                </Paper>
                            </Slide>
                        )}
                    </Box>
                </Fade>
            </Box>
        )
    }

    // List View
    return (
        <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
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
                        Event Requirements
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenDialog()}
                        sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: 600,
                            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #5a67d8 0%, #6b46a1 100%)',
                                transform: 'translateY(-2px)',
                                boxShadow: '0 6px 16px rgba(102, 126, 234, 0.4)',
                            },
                            transition: 'all 0.3s ease',
                        }}
                    >
                        Create Requirement
                    </Button>
                </Box>
            </Fade>

            <Grow in timeout={800}>
                <TableContainer
                    component={Paper}
                    sx={{
                        borderRadius: 3,
                        boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                        overflow: 'hidden',
                    }}
                >
                    <Table>
                        <TableHead>
                            <TableRow sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Event Name</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Category</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Location</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Guests</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Budget</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Created Date</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                                        <CircularProgress sx={{ color: '#667eea' }} />
                                    </TableCell>
                                </TableRow>
                            ) : eventRequirements.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                                        <Typography variant="body1" color="textSecondary" fontWeight={500}>
                                            No event requirements found. Create one to get started!
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                eventRequirements.map((requirement, index) => {
                                    const statusStyle = getStatusColor(requirement.status)
                                    return (
                                        <TableRow
                                            key={requirement.id}
                                            hover
                                            sx={{
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease',
                                                '&:hover': {
                                                    backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                                },
                                            }}
                                            onClick={() => handleRowClick(requirement)}
                                        >
                                            <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                                {requirement.eventName}
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 500 }}>{requirement.category}</TableCell>
                                            <TableCell sx={{ fontWeight: 500 }}>{requirement.location}</TableCell>
                                            <TableCell sx={{ fontWeight: 500 }}>{requirement.guestCount}</TableCell>
                                            <TableCell sx={{ fontWeight: 500 }}>{requirement.budget}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={requirement.status}
                                                    sx={{
                                                        background: statusStyle.bg,
                                                        color: statusStyle.text,
                                                        fontWeight: 600,
                                                        fontSize: '0.8rem',
                                                    }}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 500 }}>
                                                {new Date(requirement.createdAt).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                <IconButton
                                                    size="small"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        handleOpenDialog(requirement)
                                                    }}
                                                    sx={{
                                                        color: '#667eea',
                                                        transition: 'all 0.2s ease',
                                                        '&:hover': {
                                                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                                            transform: 'scale(1.1)',
                                                        },
                                                    }}
                                                >
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Grow>

            {/* Create/Edit Dialog */}
            <Dialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                    }
                }}
            >
                <form onSubmit={handleSubmit}>
                    <DialogTitle sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', py: 2.5 }}>
                        <Typography variant="h6" fontWeight={700}>
                            {editingRequirement ? 'Edit Event Requirement' : 'Create Event Requirement'}
                        </Typography>
                    </DialogTitle>
                    <DialogContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
                            <TextField
                                label="Event Name"
                                name="eventName"
                                value={formData.eventName}
                                onChange={handleChange}
                                required
                                fullWidth
                                placeholder="Enter event name"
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

                            <FormControl fullWidth required>
                                <InputLabel sx={{ fontWeight: 500 }}>Category</InputLabel>
                                <Select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    label="Category"
                                    sx={{
                                        borderRadius: 2,
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            transition: 'all 0.3s ease',
                                        },
                                        '&:hover .MuiOutlinedInput-notchedOutline': {
                                            borderColor: '#667eea',
                                            borderWidth: 2,
                                        },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                            borderColor: '#667eea',
                                            borderWidth: 2,
                                        },
                                    }}
                                >
                                    {categories.map((category) => (
                                        <MenuItem key={category} value={category} sx={{ fontWeight: 500 }}>
                                            {category}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <TextField
                                label="Location"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                required
                                fullWidth
                                placeholder="Enter location"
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

                            <TextField
                                label="Guest Count"
                                name="guestCount"
                                type="number"
                                value={formData.guestCount}
                                onChange={handleChange}
                                required
                                fullWidth
                                placeholder="Number of guests"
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

                            <TextField
                                label="Budget"
                                name="budget"
                                value={formData.budget}
                                onChange={handleChange}
                                required
                                fullWidth
                                placeholder="e.g., ₹5 Lakhs"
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

                            <TextField
                                label="Theme"
                                name="theme"
                                value={formData.theme}
                                onChange={handleChange}
                                required
                                fullWidth
                                placeholder="e.g., Traditional South Indian Theme"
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

                            <TextField
                                label="Additional Notes"
                                name="additionalNotes"
                                value={formData.additionalNotes}
                                onChange={handleChange}
                                fullWidth
                                multiline
                                rows={3}
                                placeholder="Any additional requirements or notes..."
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
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                        <Button
                            onClick={handleCloseDialog}
                            sx={{
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 600,
                                borderWidth: 2,
                                borderColor: '#e2e8f0',
                                color: '#64748b',
                                '&:hover': {
                                    borderWidth: 2,
                                    borderColor: '#cbd5e1',
                                    background: '#f8fafc',
                                },
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 600,
                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #5a67d8 0%, #6b46a1 100%)',
                                    transform: 'translateY(-2px)',
                                    boxShadow: '0 6px 16px rgba(102, 126, 234, 0.4)',
                                },
                                transition: 'all 0.3s ease',
                            }}
                        >
                            {editingRequirement ? 'Update' : 'Create'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Box>
    )
}

export default EventRequirement