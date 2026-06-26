import * as React from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

import DashboardIcon from "@mui/icons-material/Dashboard";
import AssignmentIcon from "@mui/icons-material/Assignment";
import GroupsIcon from "@mui/icons-material/Groups";
import CampaignIcon from '@mui/icons-material/Campaign';
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import LogoutIcon from "@mui/icons-material/Logout";

import { AppProvider, DashboardLayout } from "@toolpad/core";
import { createTheme } from "@mui/material/styles";
import { Box, Avatar, Typography } from "@mui/material";
import DashboardLogo from "../assets/DashboardLogo.png";


const NAVIGATION = [
    {
        segment: "dashboard",
        title: "Dashboard",
        icon: <DashboardIcon />,
    },
    {
        segment: "event-requirement",
        title: "Event Requirement",
        icon: <AssignmentIcon />,
    },
    {
        segment: "invite-responses",
        title: "Invite Responses",
        icon: <GroupsIcon />,
    },
    {
        segment: "event-request",
        title: "Event Request",
        icon: <CampaignIcon />,
    },
    {
        segment: "vendor-profile",
        title: "Vendor Profile",
        icon: <ManageAccountsIcon />,
    },
    {
        segment: "vendor-management",
        title: "Vendor Management",
        icon: <GroupsIcon />,
    },
    {
        segment: "master",
        title: "Master",
        icon: <ManageAccountsIcon />,
        children: [
            {
                segment: "event-name",
                title: "Event Name",
                icon: <AssignmentIcon />,
            },
            {
                segment: "theme",
                title: "Theme",
                icon: <CampaignIcon />,
            },
        ],
    },
];

const theme = createTheme({
    palette: {
        primary: {
            main: "#667eea",
            light: "#764ba2",
        },
        background: {
            default: "#f8fafc",
            paper: "#ffffff",
        },
        text: {
            primary: "#1a1a2e",
            secondary: "#64748b",
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    },
    components: {
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: "#ffffff",
                    backgroundImage: "linear-gradient(90deg, #ffffff 0%, #f8fafc 100%)",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
                    color: "#1a1a2e",
                    borderBottom: "1px solid #e2e8f0",
                },
            },
        },
    },
});

function MainLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();

    const router = React.useMemo(
        () => ({
            pathname: location.pathname,
            searchParams: new URLSearchParams(location.search),
            navigate: (path) => {
                const fullPath = path === 'dashboard' || path === '' ? '/dashboard' : `/dashboard/${path}`;
                navigate(fullPath);
            },
        }),
        [location, navigate]
    );

    // Filter navigation based on user role
    const filteredNavigation = React.useMemo(() => {
        const userRole = user?.role;
        const userType = user?.userType;

        let navItems = [...NAVIGATION];

        // Role-based filtering
        if (userRole === 'USER') {
            // USER can only see: Event Requirement, Invite Responses (no dashboard)
            navItems = navItems.filter(item =>
                item.segment === 'event-requirement' ||
                item.segment === 'invite-responses'
            );
        } else if (userRole === 'VENDOR') {
            // VENDOR can only see: Vendor Profile, Event Request (no dashboard)
            navItems = navItems.filter(item =>
                item.segment === 'vendor-profile' ||
                item.segment === 'event-request'
            );
        } else if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') {
            // ADMIN/SUPER_ADMIN sees everything including Vendor Management
            navItems = navItems.filter(item =>
                item.segment === 'dashboard' ||
                item.segment === 'event-requirement' ||
                item.segment === 'invite-responses' ||
                item.segment === 'event-request' ||
                item.segment === 'vendor-management' ||
                item.segment === 'master'
            );
        }

        return navItems;
    }, [user?.role, user?.userType]);

    return (
        <AppProvider
            session={React.useMemo(() => ({
                user: {
                    name: user?.name || "User",
                    email: user?.email || "",
                    image: user?.name ? `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=667eea&color=fff&size=128` : "https://avatars.githubusercontent.com/u/19550456",
                },
            }), [user])}
            authentication={React.useMemo(() => ({
                signIn: () => { },
                signOut: () => {
                    logout();
                    navigate("/", { replace: true });
                },
            }), [logout, navigate])}
            navigation={filteredNavigation}
            router={router}
            theme={theme}
            branding={{
                title: "Event Match",
                logo: (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            navigate("/dashboard");
                        }}
                    >
                        <Box
                            component="img"
                            src={DashboardLogo}
                            alt="Bee logo"
                            sx={{
                                width: { xs: 100, sm: 100 },
                                height: { xs: 100, sm: 100 },
                                objectFit: "contain",
                            }}
                        />
                    </Box>
                ),
            }}
        >
            <DashboardLayout
                sx={{
                    '& .MuiListItemIcon-root': {
                        color: '#64748b !important',
                        minWidth: '40px !important',
                    },
                    '& .MuiListItemButton-root:hover .MuiListItemIcon-root': {
                        color: '#667eea !important',
                    },
                    '& .Mui-selected .MuiListItemIcon-root': {
                        color: '#ffffff !important',
                    },
                    '& .MuiListItemText-primary': {
                        fontSize: '0.875rem !important',
                        fontWeight: '500 !important',
                        color: '#475569 !important',
                    },
                    '& .Mui-selected .MuiListItemText-primary': {
                        color: '#ffffff !important',
                        fontWeight: '600 !important',
                    },
                    '& .MuiSvgIcon-root': {
                        color: '#64748b !important',
                    },
                    '& .MuiListItemButton-root:hover .MuiSvgIcon-root': {
                        color: '#667eea !important',
                    },
                    '& .Mui-selected .MuiSvgIcon-root': {
                        color: '#ffffff !important',
                    },
                    '& .MuiListItemButton-root': {
                        borderRadius: '8px !important',
                        margin: '0 8px 4px 8px !important',
                        transition: 'all 0.2s ease !important',
                    },
                    '& .MuiListItemButton-root:hover': {
                        backgroundColor: 'rgba(102, 126, 234, 0.08) !important',
                    },
                    '& .Mui-selected': {
                        backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important',
                        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3) !important',
                    },
                    '& .MuiIconButton-root': {
                        color: '#64748b !important',
                    },
                    '& .MuiIconButton-root:hover': {
                        color: '#667eea !important',
                    },
                    '& .MuiDrawer-paper': {
                        backgroundColor: '#ffffff !important',
                        backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%) !important',
                        borderRight: '1px solid #e2e8f0 !important',
                    },
                    '& .MuiAppBar-root': {
                        backgroundColor: '#ffffff !important',
                        backgroundImage: 'linear-gradient(90deg, #ffffff 0%, #f8fafc 100%) !important',
                        color: '#1a1a2e !important',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.08) !important',
                        borderBottom: '1px solid #e2e8f0 !important',
                    },
                    '& .MuiToolbar-root .MuiIconButton-root': {
                        color: '#64748b !important',
                    },
                    '& .MuiToolbar-root .MuiIconButton-root:hover': {
                        color: '#667eea !important',
                    },
                }}
            >
                <Outlet />
            </DashboardLayout>
        </AppProvider>
    );
}

export default MainLayout;