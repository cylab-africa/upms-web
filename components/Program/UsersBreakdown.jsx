import React from "react";
import { Box, Typography, Grid, Paper, Chip } from "@mui/material";
import { styled } from "@mui/material/styles";
import Link from "next/link";
import {
    AdminPanelSettings as AdminPanelSettingsIcon,
    ManageAccounts as ManageAccountsIcon,
    SupervisorAccount as SupervisorAccountIcon,
    PeopleOutlineOutlined,
} from "@mui/icons-material";
import { MdGroups } from "react-icons/md";
import { PiUsersFourBold } from "react-icons/pi";

const UserCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(2.5),
    borderRadius: theme.spacing(1.5),
    border: `1px solid ${theme.palette.divider}`,
    transition: "all 0.3s ease-in-out",
    cursor: "pointer",
    "&:hover": {
        transform: "translateY(-2px)",
        boxShadow: theme.shadows[6],
        borderColor: theme.palette.primary.main,
    },
}));

const IconWrapper = styled(Box)(({ theme, iconcolor }) => ({
    width: 56,
    height: 56,
    borderRadius: theme.spacing(1),
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: iconcolor || theme.palette.primary.light,
    color: "white",
    marginBottom: theme.spacing(1.5),
    transition: "all 0.3s ease-in-out",
}));

const StatsChip = styled(Chip)(({ theme }) => ({
    fontWeight: 600,
    fontSize: "0.75rem",
    height: 24,
    "& .MuiChip-label": {
        paddingLeft: theme.spacing(1),
        paddingRight: theme.spacing(1),
    },
}));

const UsersBreakdown = ({ userCounts, totalUsers }) => {
    const userTypes = [
        {
            href: "admin/admins",
            icon: <AdminPanelSettingsIcon />,
            label: "Admins",
            count: userCounts.Admin,
            color: "#1976D2", // Blue
        },
        {
            href: "admin/program_admins",
            icon: <ManageAccountsIcon />,
            label: "Program Admins",
            count: userCounts.ProgramAdmins,
            color: "#2E7D32", // Green
        },
        {
            href: "admin/coordinators",
            icon: <SupervisorAccountIcon />,
            label: "Coordinators",
            count: userCounts.Coordinators,
            color: "#ED6C02", // Orange
        },
        {
            href: "admin/viewers",
            icon: <MdGroups size={24} />,
            label: "Viewers",
            count: userCounts.Viewers,
            color: "#9C27B0", // Purple
        },
        {
            href: "admin/citizens",
            icon: <PiUsersFourBold size={22} />,
            label: "Citizens",
            count: userCounts.Participants,
            color: "#D32F2F", // Red
        },
        {
            href: "admin/integrators",
            icon: <ManageAccountsIcon />,
            label: "Integrators",
            count: userCounts.Integrators,
            color: "#5E35B1", // Deep Purple
        },
    ];

    const getPercentage = (count) => {
        return totalUsers > 0 ? ((count / totalUsers) * 100).toFixed(1) : 0;
    };

    return (
        <Box>
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" p={3} pb={2}>
                <Box display="flex" alignItems="center" gap={1}>
                    <PeopleOutlineOutlined color="primary" />
                    <Typography variant="h6" fontWeight={600}>
                        Users Breakdown
                    </Typography>
                </Box>
                <StatsChip label={`Total: ${totalUsers}`} color="primary" variant="filled" />
            </Box>

            {/* User Type Cards */}
            <Box px={3} pb={3}>
                <Grid container spacing={2}>
                    {userTypes.map((userType) => (
                        <Grid item xs={6} sm={4} md={6} lg={4} key={userType.label}>
                            <Link href={userType.href} passHref>
                                <UserCard elevation={1}>
                                    <Box display="flex" flexDirection="column" alignItems="center" textAlign="center">
                                        <IconWrapper iconcolor={userType.color}>{userType.icon}</IconWrapper>

                                        <Typography variant="h5" fontWeight={700} color="text.primary" gutterBottom>
                                            {userType.count}
                                        </Typography>

                                        <Typography variant="body2" fontWeight={500} color="text.primary" gutterBottom>
                                            {userType.label}
                                        </Typography>

                                        <StatsChip
                                            label={`${getPercentage(userType.count)}%`}
                                            size="small"
                                            variant="outlined"
                                            sx={{
                                                borderColor: userType.color,
                                                color: userType.color,
                                            }}
                                        />
                                    </Box>
                                </UserCard>
                            </Link>
                        </Grid>
                    ))}
                </Grid>
            </Box>

            {/* Summary Footer */}
            <Box px={3} pb={2}>
                <Box
                    sx={{
                        backgroundColor: "grey.50",
                        borderRadius: 1,
                        p: 2,
                        border: "1px solid",
                        borderColor: "grey.200",
                    }}
                >
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">
                                Most Active Role
                            </Typography>
                            <Typography variant="subtitle2" fontWeight={600}>
                                {userTypes.reduce((max, current) => (current.count > max.count ? current : max)).label}
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">
                                System Users vs Citizens
                            </Typography>
                            <Typography variant="subtitle2" fontWeight={600}>
                                {totalUsers - userCounts.Participants} : {userCounts.Participants}
                            </Typography>
                        </Grid>
                    </Grid>
                </Box>
            </Box>
        </Box>
    );
};

export default UsersBreakdown;
