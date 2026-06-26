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
    Tabs,
    Tab,
    Grow,
    Fade,
} from '@mui/material'
import { CheckCircle, Cancel, Visibility, Star, AccessTime, Refresh } from '@mui/icons-material'
import axiosInstance from '../utils/axios'
import { useAuth } from '../context/AuthContext'

function InviteResponses() {
    const { user } = useAuth()
    const isAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN'
    const [pendingInvitations, setPendingInvitations] = useState([])
    const [acceptedInvitations, setAcceptedInvitations] = useState([])
    const [history, setHistory] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedInvitation, setSelectedInvitation] = useState(null)
    const [detailDialogOpen, setDetailDialogOpen] = useState(false)
    const [tabValue, setTabValue] = useState(0)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const endpoint = isAdmin ? '/invitations/all' : '/invitations/my-responses'
            const response = await axiosInstance.get(endpoint)
            if (response.data.success) {
                const all = response.data.data || []
                setPendingInvitations(all.filter(inv => inv.status === 'PENDING'))
                setAcceptedInvitations(all.filter(inv => inv.status === 'ACCEPTED'))
                setHistory(all.filter(inv => inv.status === 'REJECTED'))
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch responses')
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

    const tabs = [
        { label: `Pending (${pendingInvitations.length})`, icon: '⏳', color: '#ffc107' },
        { label: `Accepted (${acceptedInvitations.length})`, icon: '✅', color: '#43e97b' },
        { label: `History (${history.length})`, icon: '📋', color: '#f5576c' },
    ]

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
                        Invite Responses
                    </Typography>
                    <Button
                        variant="outlined"
                        startIcon={<Refresh />}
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
                <Paper sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                    <Tabs
                        value={tabValue}
                        onChange={(e, v) => setTabValue(v)}
                        sx={{
                            '& .MuiTab-root': {
                                fontWeight: 600,
                                fontSize: '0.95rem',
                                py: 2,
                                transition: 'all 0.3s ease',
                            },
                            '& .Mui-selected': {
                                color: '#667eea !important',
                                fontWeight: 700,
                            },
                            '& .MuiTabs-indicator': {
                                height: 3,
                                backgroundColor: '#667eea',
                                borderRadius: '3px 3px 0 0',
                            },
                        }}
                    >
                        {tabs.map((tab, index) => (
                            <Tab
                                key={index}
                                label={tab.label}
                                icon={<span style={{ fontSize: '1.2rem' }}>{tab.icon}</span>}
                                iconPosition="start"
                                sx={{
                                    '&:hover': {
                                        backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                    },
                                }}
                            />
                        ))}
                    </Tabs>
                </Paper>
            </Grow>

            {tabValue === 0 && (
                <Grow in timeout={1000}>
                    <Box>
                        {pendingInvitations.length === 0 ? (
                            <Alert severity="info" sx={{ borderRadius: 2, fontWeight: 500 }}>
                                No pending invitations. When you send invitations to vendors, they will appear here waiting for response.
                            </Alert>
                        ) : (
                            <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Vendor</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Business Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Event Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Location</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Rating</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Sent Date</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {pendingInvitations.map((invitation) => (
                                            <TableRow key={invitation.id} hover sx={{ transition: 'all 0.2s ease', '&:hover': { backgroundColor: 'rgba(102, 126, 234, 0.04)' } }}>
                                                <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                                    {invitation.vendor.name}
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>
                                                    {invitation.vendor.vendorProfile?.businessName || 'N/A'}
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>
                                                    {invitation.requirement?.eventName || 'N/A'}
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>{invitation.requirement?.location || 'N/A'}</TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                        <Star sx={{ fontSize: 18, color: '#ffc107' }} />
                                                        <Typography variant="body2" fontWeight={600}>
                                                            {invitation.vendor.vendorProfile?.averageRating || 'N/A'}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>
                                                    {new Date(invitation.createdAt).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        startIcon={<Visibility />}
                                                        onClick={() => handleViewDetails(invitation)}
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
                                                        View
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </Box>
                </Grow>
            )}

            {tabValue === 1 && (
                <Grow in timeout={1000}>
                    <Box>
                        {acceptedInvitations.length === 0 ? (
                            <Alert severity="info" sx={{ borderRadius: 2, fontWeight: 500 }}>
                                No accepted invitations yet. When vendors accept your invitations, they will appear here.
                            </Alert>
                        ) : (
                            <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Vendor</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Business Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Event Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Location</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Rating</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Response Time</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {acceptedInvitations.map((invitation) => {
                                            const statusStyle = getStatusColor(invitation.status)
                                            return (
                                                <TableRow key={invitation.id} hover sx={{ transition: 'all 0.2s ease', '&:hover': { backgroundColor: 'rgba(102, 126, 234, 0.04)' } }}>
                                                    <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                                        {invitation.vendor.name}
                                                    </TableCell>
                                                    <TableCell sx={{ fontWeight: 500 }}>
                                                        {invitation.vendor.vendorProfile?.businessName || 'N/A'}
                                                    </TableCell>
                                                    <TableCell sx={{ fontWeight: 500 }}>
                                                        {invitation.requirement?.eventName || 'N/A'}
                                                    </TableCell>
                                                    <TableCell sx={{ fontWeight: 500 }}>{invitation.requirement?.location || 'N/A'}</TableCell>
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                            <Star sx={{ fontSize: 18, color: '#ffc107' }} />
                                                            <Typography variant="body2" fontWeight={600}>
                                                                {invitation.vendor.vendorProfile?.averageRating || 'N/A'}
                                                            </Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                            <AccessTime sx={{ fontSize: 18, color: '#667eea' }} />
                                                            <Typography variant="body2" fontWeight={600}>
                                                                {invitation.vendor.vendorProfile?.averageResponseTime ? `${invitation.vendor.vendorProfile.averageResponseTime} hrs` : 'N/A'}
                                                            </Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={invitation.status}
                                                            sx={{
                                                                background: statusStyle.bg,
                                                                color: statusStyle.text,
                                                                fontWeight: 600,
                                                                fontSize: '0.8rem',
                                                            }}
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="outlined"
                                                            size="small"
                                                            startIcon={<Visibility />}
                                                            onClick={() => handleViewDetails(invitation)}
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
                                                            View
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </Box>
                </Grow>
            )}

            {tabValue === 2 && (
                <Grow in timeout={1000}>
                    <Box>
                        {history.length === 0 ? (
                            <Alert severity="info" sx={{ borderRadius: 2, fontWeight: 500 }}>
                                No history available. Rejected invitations will appear here.
                            </Alert>
                        ) : (
                            <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ background: 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)' }}>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Vendor</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Business Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Event Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Location</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Rating</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Updated</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {history.map((invitation) => {
                                            const statusStyle = getStatusColor(invitation.status)
                                            return (
                                                <TableRow key={invitation.id} hover sx={{ transition: 'all 0.2s ease', '&:hover': { backgroundColor: 'rgba(102, 126, 234, 0.04)' } }}>
                                                    <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                                        {invitation.vendor.name}
                                                    </TableCell>
                                                    <TableCell sx={{ fontWeight: 500 }}>
                                                        {invitation.vendor.vendorProfile?.businessName || 'N/A'}
                                                    </TableCell>
                                                    <TableCell sx={{ fontWeight: 500 }}>
                                                        {invitation.requirement?.eventName || 'N/A'}
                                                    </TableCell>
                                                    <TableCell sx={{ fontWeight: 500 }}>{invitation.requirement?.location || 'N/A'}</TableCell>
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
                                                                background: statusStyle.bg,
                                                                color: statusStyle.text,
                                                                fontWeight: 600,
                                                                fontSize: '0.8rem',
                                                            }}
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ fontWeight: 500 }}>
                                                        {new Date(invitation.updatedAt).toLocaleDateString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="outlined"
                                                            size="small"
                                                            startIcon={<Visibility />}
                                                            onClick={() => handleViewDetails(invitation)}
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
                                                            View
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </Box>
                </Grow>
            )}

            {/* Detail Dialog */}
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
                                    Response Details
                                </Typography>
                                <Chip
                                    label={selectedInvitation.status}
                                    sx={{
                                        background: getStatusColor(selectedInvitation.status).bg,
                                        color: getStatusColor(selectedInvitation.status).text,
                                        fontWeight: 700,
                                        fontSize: '0.85rem',
                                    }}
                                    size="small"
                                />
                            </Box>
                        </DialogTitle>
                        <DialogContent sx={{ p: 3 }}>
                            <Box sx={{ mt: 2 }}>
                                <Grid container spacing={3}>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Vendor Name
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                            {selectedInvitation.vendor.name}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Business Name
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                            {selectedInvitation.vendor.vendorProfile?.businessName || 'N/A'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Email
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                            {selectedInvitation.vendor.email}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Location
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                            {selectedInvitation.vendor.vendorProfile?.location || 'N/A'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="h6" fontWeight={700} sx={{ mt: 2, mb: 1, color: '#667eea' }}>
                                            Event Details
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Event Name
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                            {selectedInvitation.requirement?.eventName || 'N/A'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Category
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                            {selectedInvitation.requirement?.category || 'N/A'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Location
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                            {selectedInvitation.requirement?.location || 'N/A'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Budget
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                            {formatBudget(selectedInvitation.requirement?.budget)}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Guest Count
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                            {selectedInvitation.requirement?.guestCount || 'N/A'}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Theme
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                            {selectedInvitation.requirement?.theme || 'N/A'}
                                        </Typography>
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
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </Box>
    )
}

export default InviteResponses