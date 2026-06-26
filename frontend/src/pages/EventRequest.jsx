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
    Chip,
    CircularProgress,
    Alert,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Grid,
    IconButton,
    Tabs,
    Tab,
    Fade,
    Grow,
} from '@mui/material'
import { CheckCircle, Cancel, Visibility, History as HistoryIcon } from '@mui/icons-material'
import axiosInstance from '../utils/axios'
import { useAuth } from '../context/AuthContext'

function EventRequest() {
    const { user } = useAuth()
    const isAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN'

    const [newRequests, setNewRequests] = useState([])
    const [history, setHistory] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedInvitation, setSelectedInvitation] = useState(null)
    const [detailDialogOpen, setDetailDialogOpen] = useState(false)
    const [actionDialogOpen, setActionDialogOpen] = useState(false)
    const [actionType, setActionType] = useState(null)
    const [processing, setProcessing] = useState(false)
    const [tabValue, setTabValue] = useState(0)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            let newRes, historyRes

            if (isAdmin) {
                // Admin sees all requests
                const allRes = await axiosInstance.get('/invitations/all')
                if (allRes.data.success) {
                    const all = allRes.data.data
                    setNewRequests(all.filter(inv => inv.status === 'PENDING'))
                    setHistory(all.filter(inv => inv.status !== 'PENDING'))
                }
            } else {
                // Vendor sees their own requests
                const [vNewRes, vHistoryRes] = await Promise.all([
                    axiosInstance.get('/invitations/my-invitations'),
                    axiosInstance.get('/invitations/my-history'),
                ])
                if (vNewRes.data.success) setNewRequests(vNewRes.data.data || [])
                if (vHistoryRes.data.success) setHistory(vHistoryRes.data.data || [])
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch data')
        } finally {
            setLoading(false)
        }
    }

    const handleViewDetails = (invitation) => {
        setSelectedInvitation(invitation)
        setDetailDialogOpen(true)
    }

    const handleCloseDetailDialog = () => {
        setDetailDialogOpen(false)
        setSelectedInvitation(null)
    }

    const handleActionClick = (invitation, action) => {
        setSelectedInvitation(invitation)
        setActionType(action)
        setActionDialogOpen(true)
    }

    const handleCloseActionDialog = () => {
        setActionDialogOpen(false)
        setSelectedInvitation(null)
        setActionType(null)
    }

    const handleConfirmAction = async () => {
        if (!selectedInvitation || !actionType) return

        setProcessing(true)
        try {
            await axiosInstance.put(`/invitations/${selectedInvitation.id}/status`, {
                status: actionType,
            })
            handleCloseActionDialog()
            fetchData()
        } catch (err) {
            setError(err.response?.data?.error || `Failed to ${actionType.toLowerCase()} invitation`)
        } finally {
            setProcessing(false)
        }
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'ACCEPTED':
                return { bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', text: 'white' }
            case 'REJECTED':
                return { bg: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)', text: 'white' }
            default:
                return { bg: 'linear-gradient(135deg, #ffc107 0%, #ffb300 100%)', text: 'white' }
        }
    }

    const formatBudget = (budget) => {
        if (!budget) return 'N/A'
        const num = parseFloat(budget)
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(num)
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
                        {isAdmin ? 'All Event Requests' : 'Event Requests'}
                    </Typography>
                    <Button
                        variant="outlined"
                        onClick={fetchData}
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
                        Refresh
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

            <Grow in timeout={800}>
                <Paper sx={{ borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', overflow: 'hidden', mb: 3 }}>
                    <Tabs
                        value={tabValue}
                        onChange={(e, v) => setTabValue(v)}
                        sx={{
                            '& .MuiTab-root': {
                                fontWeight: 600,
                                fontSize: '0.95rem',
                                transition: 'all 0.3s ease',
                            },
                            '& .Mui-selected': {
                                color: '#667eea !important',
                            },
                            '& .MuiTabs-indicator': {
                                backgroundColor: '#667eea',
                                height: 3,
                            },
                        }}
                    >
                        <Tab label={`New Requests (${newRequests.length})`} />
                        <Tab label={`History (${history.length})`} icon={<HistoryIcon />} iconPosition="start" />
                    </Tabs>
                </Paper>
            </Grow>

            {tabValue === 0 ? (
                <>
                    {newRequests.length === 0 ? (
                        <Alert
                            severity="info"
                            sx={{
                                borderRadius: 2,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                fontWeight: 500,
                                '& .MuiAlert-icon': { color: 'white' },
                            }}
                        >
                            No new requests.
                        </Alert>
                    ) : (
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
                                            {isAdmin && <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Vendor</TableCell>}
                                            {isAdmin && <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Business</TableCell>}
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Event Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Category</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Location</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Budget</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Guests</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Date</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {newRequests.map((invitation) => (
                                            <TableRow
                                                key={invitation.id}
                                                hover
                                                sx={{
                                                    transition: 'all 0.2s ease',
                                                    '&:hover': {
                                                        backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                                    },
                                                }}
                                            >
                                                {isAdmin && (
                                                    <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                                        {invitation.vendor?.name || 'N/A'}
                                                    </TableCell>
                                                )}
                                                {isAdmin && (
                                                    <TableCell sx={{ fontWeight: 500 }}>{invitation.vendor?.vendorProfile?.businessName || 'N/A'}</TableCell>
                                                )}
                                                <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                                    <Button
                                                        variant="text"
                                                        onClick={() => handleViewDetails(invitation)}
                                                        sx={{
                                                            color: '#667eea',
                                                            textDecoration: 'underline',
                                                            textTransform: 'none',
                                                            p: 0,
                                                            minWidth: 'auto',
                                                            '&:hover': {
                                                                background: 'transparent',
                                                            },
                                                        }}
                                                    >
                                                        {invitation.requirement?.eventName || 'N/A'}
                                                    </Button>
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>{invitation.requirement?.category || 'N/A'}</TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>{invitation.requirement?.location || 'N/A'}</TableCell>
                                                <TableCell>
                                                    <Typography variant="caption" fontWeight={500}>
                                                        {formatBudget(invitation.requirement?.budget)}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>{invitation.requirement?.guestCount || 'N/A'}</TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>{new Date(invitation.createdAt).toLocaleDateString()}</TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleViewDetails(invitation)}
                                                            sx={{
                                                                color: '#667eea',
                                                                transition: 'all 0.2s ease',
                                                                '&:hover': {
                                                                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                                                    transform: 'scale(1.1)',
                                                                },
                                                            }}
                                                            title="View"
                                                        >
                                                            <Visibility fontSize="small" />
                                                        </IconButton>
                                                        {!isAdmin && (
                                                            <>
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => handleActionClick(invitation, 'ACCEPTED')}
                                                                    sx={{
                                                                        color: '#22c55e',
                                                                        transition: 'all 0.2s ease',
                                                                        '&:hover': {
                                                                            backgroundColor: 'rgba(34, 197, 94, 0.1)',
                                                                            transform: 'scale(1.1)',
                                                                        },
                                                                    }}
                                                                    title="Accept"
                                                                >
                                                                    <CheckCircle fontSize="small" />
                                                                </IconButton>
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => handleActionClick(invitation, 'REJECTED')}
                                                                    sx={{
                                                                        color: '#ef4444',
                                                                        transition: 'all 0.2s ease',
                                                                        '&:hover': {
                                                                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                                                            transform: 'scale(1.1)',
                                                                        },
                                                                    }}
                                                                    title="Reject"
                                                                >
                                                                    <Cancel fontSize="small" />
                                                                </IconButton>
                                                            </>
                                                        )}
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Grow>
                    )}
                </>
            ) : (
                <>
                    {history.length === 0 ? (
                        <Alert
                            severity="info"
                            sx={{
                                borderRadius: 2,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                fontWeight: 500,
                                '& .MuiAlert-icon': { color: 'white' },
                            }}
                        >
                            No history available.
                        </Alert>
                    ) : (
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
                                            {isAdmin && <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Vendor</TableCell>}
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Event Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Category</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Location</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Budget</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Updated</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {history.map((invitation) => (
                                            <TableRow
                                                key={invitation.id}
                                                hover
                                                sx={{
                                                    transition: 'all 0.2s ease',
                                                    '&:hover': {
                                                        backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                                    },
                                                }}
                                            >
                                                {isAdmin && (
                                                    <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                                        {invitation.vendor?.name || 'N/A'}
                                                    </TableCell>
                                                )}
                                                <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                                    {invitation.requirement?.eventName || 'N/A'}
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>{invitation.requirement?.category || 'N/A'}</TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>{invitation.requirement?.location || 'N/A'}</TableCell>
                                                <TableCell>
                                                    <Typography variant="caption" fontWeight={500}>
                                                        {formatBudget(invitation.requirement?.budget)}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={invitation.status}
                                                        sx={{
                                                            background: getStatusColor(invitation.status).bg,
                                                            color: getStatusColor(invitation.status).text,
                                                            fontWeight: 600,
                                                            fontSize: '0.8rem',
                                                        }}
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>{new Date(invitation.updatedAt).toLocaleDateString()}</TableCell>
                                                <TableCell>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleViewDetails(invitation)}
                                                        sx={{
                                                            color: '#667eea',
                                                            transition: 'all 0.2s ease',
                                                            '&:hover': {
                                                                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                                                transform: 'scale(1.1)',
                                                            },
                                                        }}
                                                        title="View"
                                                    >
                                                        <Visibility fontSize="small" />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Grow>
                    )}
                </>
            )}

            {/* View Details Dialog */}
            <Dialog
                open={detailDialogOpen}
                onClose={handleCloseDetailDialog}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                    }
                }}
            >
                {selectedInvitation && (
                    <>
                        <DialogTitle sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', py: 2.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="h6" fontWeight={700}>
                                    Event Request Details
                                </Typography>
                                <Chip
                                    label={selectedInvitation.status || selectedInvitation.requirement?.status}
                                    sx={{
                                        background: getStatusColor(selectedInvitation.status || selectedInvitation.requirement?.status).bg,
                                        color: getStatusColor(selectedInvitation.status || selectedInvitation.requirement?.status).text,
                                        fontWeight: 700,
                                        fontSize: '0.85rem',
                                    }}
                                    size="small"
                                />
                            </Box>
                        </DialogTitle>
                        <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
                            <Box sx={{ mt: 2 }}>
                                <Grid container spacing={3}>
                                    {isAdmin && (
                                        <>
                                            <Grid item xs={12} md={6}>
                                                <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                                    <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                        Vendor
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                        {selectedInvitation.vendor?.name || 'N/A'}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                                    <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                        Business
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                        {selectedInvitation.vendor?.vendorProfile?.businessName || 'N/A'}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                                    <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                        Requested By
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                        {selectedInvitation.invitedBy?.name || 'N/A'}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        </>
                                    )}
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Event Name
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedInvitation.requirement?.eventName || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Category
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedInvitation.requirement?.category || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Location
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedInvitation.requirement?.location || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Guest Count
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedInvitation.requirement?.guestCount || 'N/A'} Guests
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Budget
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {formatBudget(selectedInvitation.requirement?.budget)}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Theme
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedInvitation.requirement?.theme || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    {selectedInvitation.requirement?.additionalNotes && (
                                        <Grid item xs={12}>
                                            <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                                <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                    Additional Notes
                                                </Typography>
                                                <Typography variant="body1" fontWeight={500} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                    {selectedInvitation.requirement.additionalNotes}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    )}
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Request Date
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {new Date(selectedInvitation.requirement?.createdAt).toLocaleDateString()}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                        </DialogContent>
                        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                            <Button
                                onClick={handleCloseDetailDialog}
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
                                Close
                            </Button>
                            {selectedInvitation.status === 'PENDING' && !isAdmin && (
                                <>
                                    <Button
                                        variant="contained"
                                        startIcon={<CheckCircle />}
                                        onClick={() => { handleCloseDetailDialog(); handleActionClick(selectedInvitation, 'ACCEPTED') }}
                                        sx={{
                                            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                                            borderRadius: 2,
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            boxShadow: '0 4px 12px rgba(67, 233, 123, 0.3)',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #34d399 0%, #2ee6c4 100%)',
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 6px 16px rgba(67, 233, 123, 0.4)',
                                            },
                                            transition: 'all 0.3s ease',
                                        }}
                                    >
                                        Accept Request
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        startIcon={<Cancel />}
                                        onClick={() => { handleCloseDetailDialog(); handleActionClick(selectedInvitation, 'REJECTED') }}
                                        sx={{
                                            borderColor: '#ef4444',
                                            color: '#ef4444',
                                            borderRadius: 2,
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            borderWidth: 2,
                                            '&:hover': {
                                                borderWidth: 2,
                                                borderColor: '#dc2626',
                                                background: 'rgba(239, 68, 68, 0.08)',
                                            },
                                        }}
                                    >
                                        Reject
                                    </Button>
                                </>
                            )}
                        </DialogActions>
                    </>
                )}
            </Dialog>

            {/* Accept/Reject Confirmation Dialog */}
            {actionDialogOpen && actionType && (
                <Dialog
                    open={actionDialogOpen}
                    onClose={handleCloseActionDialog}
                    PaperProps={{
                        sx: {
                            borderRadius: 3,
                            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                        }
                    }}
                >
                    <DialogTitle sx={{ background: actionType === 'ACCEPTED' ? 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' : 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)', color: 'white', py: 2.5 }}>
                        <Typography variant="h6" fontWeight={700}>
                            {actionType === 'ACCEPTED' ? 'Accept' : 'Reject'} Event Request
                        </Typography>
                    </DialogTitle>
                    <DialogContent sx={{ p: 3 }}>
                        <Typography sx={{ mt: 1, fontSize: '1rem', lineHeight: 1.6 }}>
                            Are you sure you want to {actionType.toLowerCase()} this event request for{' '}
                            <strong>{selectedInvitation?.requirement?.eventName || 'N/A'}</strong>?
                        </Typography>
                        {actionType === 'ACCEPTED' && (
                            <Alert
                                severity="success"
                                sx={{
                                    mt: 2,
                                    borderRadius: 2,
                                    background: 'rgba(67, 233, 123, 0.1)',
                                    border: '1px solid rgba(67, 233, 123, 0.3)',
                                }}
                            >
                                By accepting, you confirm that you can handle this event. The user will be notified.
                            </Alert>
                        )}
                        {actionType === 'REJECTED' && (
                            <Alert
                                severity="warning"
                                sx={{
                                    mt: 2,
                                    borderRadius: 2,
                                    background: 'rgba(255, 193, 7, 0.1)',
                                    border: '1px solid rgba(255, 193, 7, 0.3)',
                                }}
                            >
                                By rejecting, this request will be marked as rejected. The user will be notified.
                            </Alert>
                        )}
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                        <Button
                            onClick={handleCloseActionDialog}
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
                            onClick={handleConfirmAction}
                            variant="contained"
                            disabled={processing}
                            sx={{
                                background: actionType === 'ACCEPTED' ?
                                    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' :
                                    'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 600,
                                boxShadow: actionType === 'ACCEPTED' ?
                                    '0 4px 12px rgba(67, 233, 123, 0.3)' :
                                    '0 4px 12px rgba(255, 107, 107, 0.3)',
                                '&:hover': {
                                    transform: 'translateY(-2px)',
                                    boxShadow: actionType === 'ACCEPTED' ?
                                        '0 6px 16px rgba(67, 233, 123, 0.4)' :
                                        '0 6px 16px rgba(255, 107, 107, 0.4)',
                                },
                                transition: 'all 0.3s ease',
                            }}
                        >
                            {processing ? 'Processing...' : `Yes, ${actionType.toLowerCase()}`}
                        </Button>
                    </DialogActions>
                </Dialog>
            )}
        </Box>
    )
}

export default EventRequest