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
    TextField,
    Fade,
    Grow,
    Grid,
} from '@mui/material'
import { Star, AccessTime, CheckCircle, Cancel, Send, ArrowBack } from '@mui/icons-material'
import { useParams, useNavigate } from 'react-router-dom'
import axiosInstance from '../utils/axios'

function VendorMatchingResults() {
    const { requirementId } = useParams()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [results, setResults] = useState(null)
    const [error, setError] = useState('')
    const [inviteDialogOpen, setInviteDialogOpen] = useState(false)
    const [selectedVendor, setSelectedVendor] = useState(null)
    const [inviteMessage, setInviteMessage] = useState('')
    const [sendingInvite, setSendingInvite] = useState(false)

    useEffect(() => {
        findMatchingVendors()
    }, [requirementId])

    const findMatchingVendors = async () => {
        try {
            const response = await axiosInstance.post(`/matching/find-vendors/${requirementId}`)
            if (response.data.success) {
                setResults(response.data.data)
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to find matching vendors')
        } finally {
            setLoading(false)
        }
    }

    const getVerificationColor = (status) => {
        switch (status) {
            case 'VERIFIED':
                return { bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', text: 'white' }
            case 'REJECTED':
                return { bg: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)', text: 'white' }
            default:
                return { bg: 'linear-gradient(135deg, #ffc107 0%, #ffb300 100%)', text: 'white' }
        }
    }

    const handleSendInvitation = (vendor) => {
        setSelectedVendor(vendor)
        setInviteMessage('')
        setInviteDialogOpen(true)
    }

    const handleCloseInviteDialog = () => {
        setInviteDialogOpen(false)
        setSelectedVendor(null)
        setInviteMessage('')
    }

    const handleSendInvite = async () => {
        if (!selectedVendor || !results) return

        setSendingInvite(true)
        try {
            await axiosInstance.post('/invitations/send', {
                requirementId: results.requirement.id,
                vendorId: selectedVendor.id,
                message: inviteMessage,
            })
            handleCloseInviteDialog()
            setError('')
            // Show success message
            const successMsg = document.createElement('div')
            successMsg.innerHTML = `
                <div style="position: 'fixed', top: '20px', right: '20px', zIndex: '9999', padding: '16px 24px', background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white', borderRadius: '8px', fontWeight: 600, boxShadow: '0 4px 12px rgba(67, 233, 123, 0.4)'">
                    ✓ Invitation sent successfully!
                </div>
            `
            document.body.appendChild(successMsg)
            setTimeout(() => successMsg.remove(), 3000)
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to send invitation')
        } finally {
            setSendingInvite(false)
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

    const getRankColor = (index) => {
        switch (index) {
            case 0:
                return { bg: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)', text: '#1a1a2e' }
            case 1:
                return { bg: 'linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%)', text: '#1a1a2e' }
            case 2:
                return { bg: 'linear-gradient(135deg, #cd7f32 0%, #daa520 100%)', text: 'white' }
            default:
                return { bg: '#f1f5f9', text: '#64748b' }
        }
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
                        Matching Vendors
                    </Typography>
                    <Button
                        variant="outlined"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate('/dashboard/event-requirement')}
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
                        Back to Requirements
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

            {results && (
                <>
                    {/* Requirement Details Card */}
                    <Grow in timeout={800}>
                        <Paper sx={{
                            p: { xs: 3, sm: 4 },
                            mb: 3,
                            borderRadius: 3,
                            boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                            background: 'linear-gradient(135deg, #f8fafc 0%, #e8eaf6 100%)',
                        }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                                <Box sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2,
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    fontSize: '1.5rem',
                                }}>
                                    📋
                                </Box>
                                <Typography variant="h5" fontWeight={700} sx={{ color: '#1a1a2e' }}>
                                    Event Requirement Details
                                </Typography>
                            </Box>
                            <Grid container spacing={3}>
                                <Grid item xs={12} md={6} lg={4}>
                                    <Box sx={{ p: 2, borderRadius: 2, background: 'white' }}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Event Name
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                            {results.requirement.eventName}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} md={6} lg={4}>
                                    <Box sx={{ p: 2, borderRadius: 2, background: 'white' }}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Location
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                            {results.requirement.location}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} md={6} lg={4}>
                                    <Box sx={{ p: 2, borderRadius: 2, background: 'white' }}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Theme
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                            {results.requirement.theme}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} md={6} lg={4}>
                                    <Box sx={{ p: 2, borderRadius: 2, background: 'white' }}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Budget
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                            {results.requirement.budget}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} md={6} lg={4}>
                                    <Box sx={{ p: 2, borderRadius: 2, background: 'white' }}>
                                        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Guest Count
                                        </Typography>
                                        <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                            {results.requirement.guestCount} Guests
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} md={6} lg={4}>
                                    <Box sx={{
                                        p: 2,
                                        borderRadius: 2,
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    }}>
                                        <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'rgba(255,255,255,0.9)' }}>
                                            Total Matches
                                        </Typography>
                                        <Typography variant="body1" fontWeight={700} sx={{ mt: 0.5, color: 'white', fontSize: '1.3rem' }}>
                                            {results.totalMatches} vendors found
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Paper>
                    </Grow>

                    {/* Matching Vendors Table */}
                    {results.matchedVendors.length === 0 ? (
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
                            No vendors match your requirements. Try adjusting your criteria.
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
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Rank</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Business Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Location</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Budget Range</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Rating</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Response Time</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Verification</TableCell>
                                            <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Action</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {results.matchedVendors.map((vendor, index) => {
                                            const rankStyle = getRankColor(index)
                                            return (
                                                <TableRow
                                                    key={vendor.id}
                                                    hover
                                                    sx={{
                                                        transition: 'all 0.2s ease',
                                                        '&:hover': {
                                                            backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                                        },
                                                    }}
                                                >
                                                    <TableCell>
                                                        <Box sx={{
                                                            width: 36,
                                                            height: 36,
                                                            borderRadius: '50%',
                                                            background: rankStyle.bg,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            fontWeight: 700,
                                                            color: rankStyle.text,
                                                            fontSize: '0.95rem',
                                                            boxShadow: index < 3 ? '0 2px 8px rgba(0,0,0,0.15)' : 'none',
                                                        }}>
                                                            {index + 1}
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                                        {vendor.businessName || vendor.name}
                                                    </TableCell>
                                                    <TableCell sx={{ fontWeight: 500 }}>{vendor.location}</TableCell>
                                                    <TableCell>
                                                        <Typography variant="caption" fontWeight={500}>
                                                            {formatBudget(vendor.minimumBudget)} - {formatBudget(vendor.maximumBudget)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                            <Star sx={{ fontSize: 18, color: '#ffc107' }} />
                                                            <Typography variant="body2" fontWeight={600}>
                                                                {vendor.averageRating || 'N/A'}
                                                            </Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                            <AccessTime sx={{ fontSize: 18, color: '#667eea' }} />
                                                            <Typography variant="body2" fontWeight={500}>
                                                                {vendor.averageResponseTime ? `${vendor.averageResponseTime} hrs` : 'N/A'}
                                                            </Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={vendor.status}
                                                            sx={{
                                                                background: vendor.status === 'ACTIVE' ?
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
                                                        <Chip
                                                            label={vendor.verificationStatus}
                                                            sx={{
                                                                background: getVerificationColor(vendor.verificationStatus).bg,
                                                                color: getVerificationColor(vendor.verificationStatus).text,
                                                                fontWeight: 600,
                                                                fontSize: '0.8rem',
                                                            }}
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="contained"
                                                            size="small"
                                                            startIcon={<Send />}
                                                            onClick={() => handleSendInvitation(vendor)}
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
                                                            Invite
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Grow>
                    )}
                </>
            )}

            {/* Send Invitation Dialog */}
            <Dialog
                open={inviteDialogOpen}
                onClose={handleCloseInviteDialog}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                    }
                }}
            >
                <DialogTitle sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', py: 2.5 }}>
                    <Typography variant="h6" fontWeight={700}>
                        Send Invitation to {selectedVendor?.businessName || selectedVendor?.name}
                    </Typography>
                </DialogTitle>
                <DialogContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
                        <Alert
                            severity="info"
                            sx={{
                                borderRadius: 2,
                                background: 'rgba(102, 126, 234, 0.1)',
                                border: '1px solid rgba(102, 126, 234, 0.3)',
                                '& .MuiAlert-icon': { color: '#667eea' },
                            }}
                        >
                            You are inviting this vendor for: <strong>{results?.requirement?.eventName}</strong>
                        </Alert>
                        <TextField
                            label="Message (Optional)"
                            multiline
                            rows={4}
                            value={inviteMessage}
                            onChange={(e) => setInviteMessage(e.target.value)}
                            placeholder="Add a personal message to the vendor..."
                            fullWidth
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
                        onClick={handleCloseInviteDialog}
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
                        onClick={handleSendInvite}
                        variant="contained"
                        disabled={sendingInvite}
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
                        {sendingInvite ? 'Sending...' : 'Send Invitation'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

export default VendorMatchingResults