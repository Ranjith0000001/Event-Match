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
    Avatar,
    Fade,
    Grow,
} from '@mui/material'
import { Star, Visibility, CheckCircle, Cancel } from '@mui/icons-material'
import axiosInstance from '../utils/axios'

function VendorManagement() {
    const [vendors, setVendors] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedVendor, setSelectedVendor] = useState(null)
    const [detailDialogOpen, setDetailDialogOpen] = useState(false)

    useEffect(() => {
        fetchAllVendors()
    }, [])

    const fetchAllVendors = async () => {
        try {
            const response = await axiosInstance.get('/vendor-profile/all')
            if (response.data.success) {
                setVendors(response.data.data || [])
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch vendors')
        } finally {
            setLoading(false)
        }
    }

    const handleViewDetails = (vendor) => {
        setSelectedVendor(vendor)
        setDetailDialogOpen(true)
    }

    const handleCloseDetailDialog = () => {
        setDetailDialogOpen(false)
        setSelectedVendor(null)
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
                        Vendor Management
                    </Typography>
                    <Button
                        variant="outlined"
                        onClick={fetchAllVendors}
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

            {vendors.length === 0 ? (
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
                    No vendors found. Vendors will appear here after registration.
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
                                    <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Vendor</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Business Name</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Email</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Location</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Budget Range</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Rating</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Status</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Verification</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: 'white', py: 2 }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {vendors.map((vendor) => (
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
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                <Avatar sx={{
                                                    width: 36,
                                                    height: 36,
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                    fontSize: '0.875rem',
                                                    fontWeight: 600,
                                                }}>
                                                    {vendor.name?.slice(0, 2).toUpperCase()}
                                                </Avatar>
                                                <Typography variant="body2" fontWeight={600} sx={{ color: '#1a1a2e' }}>
                                                    {vendor.name}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{ color: '#667eea', fontWeight: 600, fontSize: '0.95rem' }}>
                                            {vendor.vendorProfile?.businessName || 'N/A'}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 500 }}>{vendor.email}</TableCell>
                                        <TableCell sx={{ fontWeight: 500 }}>{vendor.vendorProfile?.location || 'N/A'}</TableCell>
                                        <TableCell>
                                            <Typography variant="caption" fontWeight={500}>
                                                {formatBudget(vendor.vendorProfile?.minimumBudget)} - {formatBudget(vendor.vendorProfile?.maximumBudget)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <Star sx={{ fontSize: 18, color: '#ffc107' }} />
                                                <Typography variant="body2" fontWeight={600}>
                                                    {vendor.vendorProfile?.averageRating || 'N/A'}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={vendor.vendorProfile?.status || 'N/A'}
                                                sx={{
                                                    background: vendor.vendorProfile?.status === 'ACTIVE' ?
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
                                                label={vendor.vendorProfile?.verificationStatus || 'N/A'}
                                                sx={{
                                                    background: getVerificationColor(vendor.vendorProfile?.verificationStatus).bg,
                                                    color: getVerificationColor(vendor.vendorProfile?.verificationStatus).text,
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
                                                onClick={() => handleViewDetails(vendor)}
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
                </Grow>
            )}

            {/* Vendor Details Dialog */}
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
                {selectedVendor && (
                    <>
                        <DialogTitle sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', py: 2.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="h6" fontWeight={700}>
                                    Vendor Details
                                </Typography>
                                <Chip
                                    label={selectedVendor.vendorProfile?.verificationStatus || 'N/A'}
                                    sx={{
                                        background: getVerificationColor(selectedVendor.vendorProfile?.verificationStatus).bg,
                                        color: getVerificationColor(selectedVendor.vendorProfile?.verificationStatus).text,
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
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Vendor Name
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedVendor.name}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Email
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedVendor.email}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Phone
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedVendor.phone || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                User Type
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedVendor.userType}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="h6" fontWeight={700} sx={{ mt: 2, mb: 1, color: '#667eea' }}>
                                            Business Information
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Business Name
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedVendor.vendorProfile?.businessName || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Location
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedVendor.vendorProfile?.location || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Event Types
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedVendor.vendorProfile?.eventTypes || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Themes Supported
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedVendor.vendorProfile?.themesSupported || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Minimum Budget
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {formatBudget(selectedVendor.vendorProfile?.minimumBudget)}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Maximum Budget
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {formatBudget(selectedVendor.vendorProfile?.maximumBudget)}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Average Rating
                                            </Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                                                <Star sx={{ color: '#ffc107' }} />
                                                <Typography variant="body1" fontWeight={600} sx={{ color: '#1a1a2e' }}>
                                                    {selectedVendor.vendorProfile?.averageRating || 'N/A'}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Average Response Time
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedVendor.vendorProfile?.averageResponseTime ? `${selectedVendor.vendorProfile.averageResponseTime} hrs` : 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Available Dates
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {selectedVendor.vendorProfile?.availableDates || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Status
                                            </Typography>
                                            <Box sx={{ mt: 0.5 }}>
                                                <Chip
                                                    label={selectedVendor.vendorProfile?.status || 'N/A'}
                                                    sx={{
                                                        background: selectedVendor.vendorProfile?.status === 'ACTIVE' ?
                                                            'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' :
                                                            'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)',
                                                        color: 'white',
                                                        fontWeight: 600,
                                                    }}
                                                    size="small"
                                                />
                                            </Box>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Verification Status
                                            </Typography>
                                            <Box sx={{ mt: 0.5 }}>
                                                <Chip
                                                    label={selectedVendor.vendorProfile?.verificationStatus || 'N/A'}
                                                    sx={{
                                                        background: getVerificationColor(selectedVendor.vendorProfile?.verificationStatus).bg,
                                                        color: getVerificationColor(selectedVendor.vendorProfile?.verificationStatus).text,
                                                        fontWeight: 600,
                                                    }}
                                                    size="small"
                                                />
                                            </Box>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ p: 2, borderRadius: 2, background: '#f8fafc' }}>
                                            <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Registered Date
                                            </Typography>
                                            <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: '#1a1a2e' }}>
                                                {new Date(selectedVendor.createdAt).toLocaleDateString()}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                        </DialogContent>
                        <DialogActions sx={{ px: 3, pb: 3 }}>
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

export default VendorManagement