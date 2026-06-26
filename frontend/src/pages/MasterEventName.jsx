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
    Chip,
    IconButton,
    CircularProgress,
    Grow,
    Fade,
    Alert,
} from '@mui/material'
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, CheckCircle, Cancel } from '@mui/icons-material'
import axiosInstance from '../utils/axios'

function MasterEventName() {
    const [eventNames, setEventNames] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingItem, setEditingItem] = useState(null)
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        isActive: true,
    })

    useEffect(() => {
        fetchEventNames()
    }, [])

    const fetchEventNames = async () => {
        try {
            const response = await axiosInstance.get('/master/event-names')
            if (response.data.success) {
                setEventNames(response.data.data || [])
            }
        } catch (error) {
            console.error('Error fetching event names:', error)
            setError(error.response?.data?.error || 'Failed to fetch event names')
        } finally {
            setLoading(false)
        }
    }

    const handleOpenDialog = (item = null) => {
        if (item) {
            setEditingItem(item)
            setFormData({
                name: item.name,
                description: item.description || '',
                isActive: item.isActive,
            })
        } else {
            setEditingItem(null)
            setFormData({
                name: '',
                description: '',
                isActive: true,
            })
        }
        setDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setDialogOpen(false)
        setEditingItem(null)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editingItem) {
                await axiosInstance.put(`/master/event-names/${editingItem.id}`, formData)
                setSuccess('Event name updated successfully')
            } else {
                await axiosInstance.post('/master/event-names', formData)
                setSuccess('Event name created successfully')
            }
            handleCloseDialog()
            fetchEventNames()
            setTimeout(() => setSuccess(''), 3000)
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to save event name')
        }
    }

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await axiosInstance.delete(`/master/event-names/${id}`)
                setSuccess('Event name deleted successfully')
                fetchEventNames()
                setTimeout(() => setSuccess(''), 3000)
            } catch (error) {
                setError(error.response?.data?.error || 'Failed to delete event name')
            }
        }
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        })
    }

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <CircularProgress sx={{ color: '#6c63ff', size: 60 }} />
            </Box>
        )
    }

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
                        Event Names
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
                        Create Event Name
                    </Button>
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
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Description</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {eventNames.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                                        <Typography variant="body1" color="textSecondary" fontWeight={500}>
                                            No event names found. Create one to get started!
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                eventNames.map((item) => (
                                    <TableRow
                                        key={item.id}
                                        hover
                                        sx={{
                                            transition: 'all 0.2s ease',
                                            '&:hover': {
                                                backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                            },
                                        }}
                                    >
                                        <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                            {item.name}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 500, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {item.description || '-'}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={item.isActive ? 'Active' : 'Inactive'}
                                                sx={{
                                                    background: item.isActive ?
                                                        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' :
                                                        'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)',
                                                    color: 'white',
                                                    fontWeight: 600,
                                                    fontSize: '0.8rem',
                                                }}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <IconButton
                                                size="small"
                                                onClick={() => handleOpenDialog(item)}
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
                                            <IconButton
                                                size="small"
                                                onClick={() => handleDelete(item.id)}
                                                sx={{
                                                    color: '#ef4444',
                                                    transition: 'all 0.2s ease',
                                                    '&:hover': {
                                                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                                        transform: 'scale(1.1)',
                                                    },
                                                }}
                                            >
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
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
                            {editingItem ? 'Edit Event Name' : 'Create Event Name'}
                        </Typography>
                    </DialogTitle>
                    <DialogContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
                            <TextField
                                label="Event Name"
                                name="name"
                                value={formData.name}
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
                            <TextField
                                label="Description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                fullWidth
                                multiline
                                rows={3}
                                placeholder="Enter description (optional)"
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
                            {editingItem ? 'Update' : 'Create'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Box>
    )
}

export default MasterEventName