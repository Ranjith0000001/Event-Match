import { Typography, Box, Paper, Avatar, Grid, Divider } from '@mui/material'
import { useAuth } from '../context/AuthContext'

function Profile() {
    const { user } = useAuth()

    return (
        <Box sx={{ flexGrow: 1, p: 3 }}>
            <Typography variant="h4" fontWeight={700} sx={{ mb: 3, color: '#1a1a2e' }}>
                My Profile
            </Typography>

            <Paper sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Avatar
                        sx={{
                            width: 80,
                            height: 80,
                            bgcolor: '#6c63ff',
                            fontSize: 32,
                            fontWeight: 600,
                            mr: 3,
                        }}
                    >
                        {user?.name ? user.name.slice(0, 2).toUpperCase() : "US"}
                    </Avatar>
                    <Box>
                        <Typography variant="h5" fontWeight={600}>
                            {user?.name || "User"}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                            {user?.email || ""}
                        </Typography>
                        <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5, display: 'block' }}>
                            Role: {user?.role || "USER"}
                        </Typography>
                    </Box>
                </Box>

                <Divider sx={{ my: 3 }} />

                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 0.5 }}>
                            Full Name
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                            {user?.name || "N/A"}
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 0.5 }}>
                            Email Address
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                            {user?.email || "N/A"}
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 0.5 }}>
                            Role
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                            {user?.role || "N/A"}
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 0.5 }}>
                            Account Status
                        </Typography>
                        <Typography variant="body1" fontWeight={500} color={user?.isActive ? "#43e97b" : "#f5576c"}>
                            {user?.isActive ? "Active" : "Inactive"}
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 0.5 }}>
                            Member Since
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                            {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                        </Typography>
                    </Grid>
                </Grid>
            </Paper>
        </Box>
    )
}

export default Profile