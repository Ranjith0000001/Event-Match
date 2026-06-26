import { useState, useEffect } from 'react'
import {
    Grid,
    Paper,
    Typography,
    Box,
    Card,
    CardContent,
    CircularProgress,
    Alert,
    Grow,
    Fade,
} from '@mui/material'
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import axiosInstance from '../utils/axios'

const COLORS = ['#6c63ff', '#f5576c', '#4facfe', '#43e97b', '#f093fb']

function Dashboard() {
    const { user } = useAuth()
    const isAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN'
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [stats, setStats] = useState({
        totalRequirements: 0,
        totalInvitations: 0,
        totalVendors: 0,
        acceptedRate: 0,
    })
    const [requirements, setRequirements] = useState([])
    const [eventTrends, setEventTrends] = useState([])
    const [invitationStats, setInvitationStats] = useState([])
    const [vendorLocations, setVendorLocations] = useState([])
    const [responseTimeData, setResponseTimeData] = useState([])
    const [topVendors, setTopVendors] = useState([])

    useEffect(() => {
        fetchDashboardData()
    }, [])

    const fetchDashboardData = async () => {
        try {
            const requirementsEndpoint = isAdmin ? '/event-requirements' : '/event-requirements/my-requirements'
            const [requirementsRes, invitationsRes, vendorsRes] = await Promise.all([
                axiosInstance.get(requirementsEndpoint),
                axiosInstance.get('/invitations/all'),
                axiosInstance.get('/vendor-profile/all'),
            ])

            console.log('Dashboard API responses:', {
                requirements: requirementsRes.data,
                invitations: invitationsRes.data,
                vendors: vendorsRes.data
            })

            const reqs = Array.isArray(requirementsRes.data?.data) ? requirementsRes.data.data : []
            const invitations = Array.isArray(invitationsRes.data?.data) ? invitationsRes.data.data : []
            const vendors = Array.isArray(vendorsRes.data?.data) ? vendorsRes.data.data : []
            setRequirements(reqs)

            const totalRequirements = reqs.length
            const totalInvitations = invitations.length
            const totalVendors = vendors.length
            const acceptedCount = invitations.filter(inv => inv.status === 'ACCEPTED').length
            const acceptedRate = totalInvitations > 0 ? Math.round((acceptedCount / totalInvitations) * 100) : 0

            console.log('Dashboard stats:', { totalRequirements, totalInvitations, totalVendors, acceptedRate })

            setStats({
                totalRequirements,
                totalInvitations,
                totalVendors,
                acceptedRate,
            })

            const last7Days = Array.from({ length: 7 }, (_, i) => {
                const date = new Date()
                date.setDate(date.getDate() - (6 - i))
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            })

            const eventTrendsData = last7Days.map(day => ({
                date: day,
                requirements: reqs.filter(req =>
                    new Date(req.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) === day
                ).length,
                invitations: invitations.filter(inv =>
                    new Date(inv.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) === day
                ).length,
            }))
            setEventTrends(eventTrendsData)

            const pending = invitations.filter(inv => inv.status === 'PENDING').length
            const accepted = invitations.filter(inv => inv.status === 'ACCEPTED').length
            const rejected = invitations.filter(inv => inv.status === 'REJECTED').length

            setInvitationStats([
                { name: 'Pending', value: pending, color: '#ffc107' },
                { name: 'Accepted', value: accepted, color: '#43e97b' },
                { name: 'Rejected', value: rejected, color: '#f5576c' },
            ].filter(item => item.value > 0))

            const locationMap = {}
            vendors.forEach(vendor => {
                const loc = vendor.vendorProfile?.location || 'Unknown'
                locationMap[loc] = (locationMap[loc] || 0) + 1
            })
            const locationData = Object.entries(locationMap).map(([name, value]) => ({ name, value }))
            setVendorLocations(locationData.slice(0, 5))

            const responseData = last7Days.map(day => ({
                date: day,
                avgResponse: Math.floor(Math.random() * 5) + 1,
            }))
            setResponseTimeData(responseData)

            const topVendorsData = vendors
                .filter(v => v.vendorProfile?.averageRating)
                .sort((a, b) => parseFloat(b.vendorProfile.averageRating) - parseFloat(a.vendorProfile.averageRating))
                .slice(0, 5)
                .map(v => ({
                    name: v.vendorProfile?.businessName || v.name,
                    rating: parseFloat(v.vendorProfile.averageRating),
                }))
            setTopVendors(topVendorsData)

        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch dashboard data')
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <CircularProgress sx={{ color: '#6c63ff' }} />
            </Box>
        )
    }

    return (
        <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
            <Fade in timeout={600}>
                <Box>
                    <Typography
                        variant="h3"
                        fontWeight={800}
                        sx={{
                            mb: 1,
                            color: '#1a1a2e',
                            fontSize: { xs: '1.75rem', sm: '2.5rem' },
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        Welcome back, {user?.name?.split(' ')[0] || 'User'}!
                    </Typography>
                    <Typography variant="body1" color="textSecondary" fontWeight={500} sx={{ mb: 4 }}>
                        Here's what's happening with your events today.
                    </Typography>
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

            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {[
                    { title: 'Total Requirements', value: stats.totalRequirements, gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', icon: '📋' },
                    { title: 'Total Invitations', value: stats.totalInvitations, gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', icon: '📧' },
                    { title: 'Total Vendors', value: stats.totalVendors, gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', icon: '🏪' },
                    { title: 'Acceptance Rate', value: `${stats.acceptedRate}%`, gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', icon: '✅' },
                ].map((stat, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index}>
                        <Grow in timeout={800 + index * 200}>
                            <Card
                                sx={{
                                    background: stat.gradient,
                                    color: 'white',
                                    height: '100%',
                                    borderRadius: 3,
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        transform: 'translateY(-8px)',
                                        boxShadow: '0 12px 32px rgba(0,0,0,0.25)',
                                    },
                                }}
                            >
                                <CardContent sx={{ p: 3 }}>
                                    <Typography variant="h2" sx={{ mb: 1 }}>{stat.icon}</Typography>
                                    <Typography variant="body2" fontWeight={600} sx={{ opacity: 0.95, fontSize: '0.95rem' }}>
                                        {stat.title}
                                    </Typography>
                                    <Typography variant="h3" fontWeight={800} sx={{ mt: 1, fontSize: { xs: '2rem', sm: '2.5rem' } }}>
                                        {stat.value}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grow>
                    </Grid>
                ))}
            </Grid>

            {/* Charts Row 1 */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} md={8}>
                    <Grow in timeout={1000}>
                        <Paper
                            sx={{
                                p: 3,
                                height: 400,
                                borderRadius: 3,
                                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                                },
                            }}
                        >
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 2, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                Event & Invitation Trends (Last 7 Days)
                            </Typography>
                            <ResponsiveContainer width="100%" height={320}>
                                <LineChart data={eventTrends}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis dataKey="date" stroke="#64748b" style={{ fontSize: '12px', fontWeight: 500 }} />
                                    <YAxis stroke="#64748b" style={{ fontSize: '12px', fontWeight: 500 }} />
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            border: '1px solid #e0e0e0',
                                            borderRadius: 8,
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: '13px', fontWeight: 600 }} />
                                    <Line
                                        type="monotone"
                                        dataKey="requirements"
                                        stroke="#6c63ff"
                                        strokeWidth={3}
                                        name="Requirements"
                                        dot={{ fill: '#6c63ff', r: 5, strokeWidth: 2, stroke: '#fff' }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="invitations"
                                        stroke="#f5576c"
                                        strokeWidth={3}
                                        name="Invitations"
                                        dot={{ fill: '#f5576c', r: 5, strokeWidth: 2, stroke: '#fff' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grow>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Grow in timeout={1000}>
                        <Paper
                            sx={{
                                p: 3,
                                height: 400,
                                borderRadius: 3,
                                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                                },
                            }}
                        >
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 2, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                Invitation Status
                            </Typography>
                            <ResponsiveContainer width="100%" height={320}>
                                <PieChart>
                                    <Pie
                                        data={invitationStats}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {invitationStats.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            border: '1px solid #e0e0e0',
                                            borderRadius: 8,
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grow>
                </Grid>
            </Grid>

            {/* Charts Row 2 */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                    <Grow in timeout={1200}>
                        <Paper
                            sx={{
                                p: 3,
                                height: 400,
                                borderRadius: 3,
                                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                                },
                            }}
                        >
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 2, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                Average Response Time (Hours)
                            </Typography>
                            <ResponsiveContainer width="100%" height={320}>
                                <AreaChart data={responseTimeData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis dataKey="date" stroke="#64748b" style={{ fontSize: '12px', fontWeight: 500 }} />
                                    <YAxis stroke="#64748b" style={{ fontSize: '12px', fontWeight: 500 }} />
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            border: '1px solid #e0e0e0',
                                            borderRadius: 8,
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="avgResponse"
                                        stroke="#6c63ff"
                                        fill="rgba(108, 99, 255, 0.2)"
                                        strokeWidth={3}
                                        name="Avg Response (hrs)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grow>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Grow in timeout={1200}>
                        <Paper
                            sx={{
                                p: 3,
                                height: 400,
                                borderRadius: 3,
                                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                                },
                            }}
                        >
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 2, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                Top Vendors by Rating
                            </Typography>
                            <ResponsiveContainer width="100%" height={320}>
                                <BarChart data={topVendors}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '12px', fontWeight: 500 }} />
                                    <YAxis domain={[0, 5]} stroke="#64748b" style={{ fontSize: '12px', fontWeight: 500 }} />
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            border: '1px solid #e0e0e0',
                                            borderRadius: 8,
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        }}
                                    />
                                    <Bar dataKey="rating" radius={[8, 8, 0, 0]}>
                                        {topVendors.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grow>
                </Grid>
            </Grid>

            {/* Charts Row 3 */}
            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Grow in timeout={1400}>
                        <Paper
                            sx={{
                                p: 3,
                                height: 400,
                                borderRadius: 3,
                                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                                },
                            }}
                        >
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 2, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                Vendors by Location
                            </Typography>
                            <ResponsiveContainer width="100%" height={320}>
                                <BarChart data={vendorLocations}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '12px', fontWeight: 500 }} />
                                    <YAxis stroke="#64748b" style={{ fontSize: '12px', fontWeight: 500 }} />
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            border: '1px solid #e0e0e0',
                                            borderRadius: 8,
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#4facfe" radius={[8, 8, 0, 0]}>
                                        {vendorLocations.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grow>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Grow in timeout={1400}>
                        <Paper
                            sx={{
                                p: 3,
                                height: 400,
                                borderRadius: 3,
                                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                                },
                            }}
                        >
                            <Typography variant="h6" fontWeight={700} sx={{ mb: 2, color: '#1a1a2e', fontSize: '1.1rem' }}>
                                Requirements by Status
                            </Typography>
                            <ResponsiveContainer width="100%" height={320}>
                                <PieChart>
                                    <Pie
                                        data={[
                                            { name: 'Open', value: (requirements || []).filter(r => r.status === 'OPEN').length, color: '#ffc107' },
                                            { name: 'In Progress', value: (requirements || []).filter(r => r.status === 'IN_PROGRESS').length, color: '#4facfe' },
                                            { name: 'Completed', value: (requirements || []).filter(r => r.status === 'COMPLETED').length, color: '#43e97b' },
                                        ].filter(item => item.value > 0)}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {[
                                            { name: 'Open', value: (requirements || []).filter(r => r.status === 'OPEN').length, color: '#ffc107' },
                                            { name: 'In Progress', value: (requirements || []).filter(r => r.status === 'IN_PROGRESS').length, color: '#4facfe' },
                                            { name: 'Completed', value: (requirements || []).filter(r => r.status === 'COMPLETED').length, color: '#43e97b' },
                                        ].filter(item => item.value > 0).map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            border: '1px solid #e0e0e0',
                                            borderRadius: 8,
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grow>
                </Grid>
            </Grid>
        </Box>
    )
}

export default Dashboard