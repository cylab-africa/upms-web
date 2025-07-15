import {
    AccessAlarmOutlined,
    AdminPanelSettings as AdminPanelSettingsIcon,
    ManageAccounts as ManageAccountsIcon,
    PeopleOutlineOutlined,
    SupervisorAccount as SupervisorAccountIcon,
} from "@mui/icons-material";
import { Box, Chip, CircularProgress, Grid, Paper, Typography } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { MdGroups } from "react-icons/md";
import { PiUsersFourBold } from "react-icons/pi";
import { useSelector } from "react-redux";
import Layout from "../../components/Layout/Layout";
import ProgramsByDate from "../../components/Program/ProgramsByDate";
import ProgramsByStatus from "../../components/Program/ProgramsByStatus";
import ProgramStatusChart from "../../components/Program/ProgramStatusChart";
import VerificationSummary from "../../components/Program/VerificationSummary";
import { useAppContext } from "../../context/AppContext";
import { selectCurrentRole } from "../../lib/features/auth/authSlice";
import { useGetDashboardDataQuery } from "../../lib/features/dashboard/dashboardSlice";

export default function Dashboard() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const { data: dashboardData, isLoading: isDashboardDataLoading } = useGetDashboardDataQuery();

    // Process user counts for UserBreakdown
    const userCounts = {
        Admin: dashboardData?.users?.numberOfAdmins ?? 0,
        ProgramAdmins: dashboardData?.users?.numberOfProgramAdmins ?? 0,
        Coordinators: dashboardData?.users?.numberOfCoordinators ?? 0,
        Viewers: dashboardData?.users?.numberOfViewers ?? 0,
        Citizens: dashboardData?.citizens?.numberOfAll ?? 0,
        Integrators: dashboardData?.integrators?.numberOfAll ?? 0,
    };

    useEffect(() => {
        if (role !== "event_admin") {
            router.push("/");
            return;
        }

        setLoading(isDashboardDataLoading);
    }, [role, isDashboardDataLoading, router, setLoading]);

    return (
        <Layout user_role={role} title="Dashboard" appBarTitle="Dashboard">
            {!dashboardData || isDashboardDataLoading ? (
                <Box display={"flex"} justifyContent={"center"} alignItems={"center"}>
                    <CircularProgress />
                </Box>
            ) : (
                <Box mb={5} pt={2}>
                    <Grid container spacing={3} alignItems={"stretch"}>
                        {/* Calendar Section */}
                        <Grid item xs={12} md={4} lg={3} order={{ xs: 2, md: 1 }}>
                            <Paper elevation={1} sx={{ height: "100%" }}>
                                <ProgramsByDate programs={dashboardData?.programs?.list} />
                            </Paper>
                        </Grid>

                        {/* Charts Section */}
                        <Grid item xs={12} md={8} lg={9} order={{ xs: 1, md: 2 }}>
                            <Grid container spacing={3} alignItems="stretch">
                                {/* Programs Status Section */}
                                <Grid item xs={12} lg={6}>
                                    <Paper elevation={1} sx={{ height: "100%" }}>
                                        <Box display={"flex"} justifyContent={"space-between"} p={3} mb={3}>
                                            <Box
                                                display="flex"
                                                alignItems="center"
                                                justifyContent={"space-between"}
                                                gap={1}
                                            >
                                                <AccessAlarmOutlined color="primary" />
                                                <Typography variant="h6">Programs Status</Typography>
                                            </Box>

                                            <Chip
                                                label={`Total: ${dashboardData.programs.numberOfPrograms}`}
                                                color="primary"
                                                variant="filled"
                                                sx={{ fontWeight: 600 }}
                                            />
                                        </Box>
                                        {/* <pre>{JSON.stringify(dashboardData, null, 4)}</pre> */}
                                        {dashboardData.programs.numberOfPrograms > 0 ? (
                                            <ProgramStatusChart programs={dashboardData.programs} />
                                        ) : (
                                            <Typography align="center" color="text.secondary">
                                                No Programs Found
                                            </Typography>
                                        )}
                                    </Paper>
                                </Grid>
                                <Grid item xs={12} lg={6}>
                                    <VerificationSummary verifications={dashboardData.verifications} />
                                </Grid>

                                {/* Recent Programs */}
                                <Grid item xs={12} lg={6}>
                                    <ProgramsByStatus programs={dashboardData.programs.list} />
                                </Grid>

                                {/* Users Breakdown */}
                                <Grid item xs={12} lg={6}>
                                    <Paper elevation={1} sx={{ height: "100%", pb: 3 }}>
                                        <Box display={"flex"} justifyContent={"space-between"} p={3}>
                                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                                                <PeopleOutlineOutlined color="primary" />
                                                <Typography variant="h6">Users Breakdown</Typography>
                                            </Box>
                                            <Chip
                                                label={`Total: ${dashboardData.users.numberOfAll}`}
                                                color="primary"
                                                variant="filled"
                                                sx={{ fontWeight: 600 }}
                                            />
                                        </Box>
                                        <Grid container spacing={3} px={3}>
                                            {/* <UserLink
                                                href="program_admin/admins"
                                                icon={<AdminPanelSettingsIcon size={32} />}
                                                label="Admins"
                                                count={userCounts.Admin}
                                            /> */}
                                            {/* <UserLink
                                                href="program_admin/program_admins"
                                                icon={<ManageAccountsIcon size={32} />}
                                                label="Program Admins"
                                                count={userCounts.ProgramAdmins}
                                            /> */}
                                            <UserLink
                                                href="program_admin/coordinators"
                                                icon={<SupervisorAccountIcon size={32} />}
                                                label="Coordinators"
                                                count={userCounts.Coordinators}
                                            />

                                            {/* <UserLink
                                                href="program_admin/viewers"
                                                icon={<MdGroups size={32} />}
                                                label="Viewers"
                                                count={userCounts.Viewers}
                                            /> */}
                                            {/* <UserLink
                                                href="admin/citizens"
                                                icon={<PiUsersFourBold size={22} />}
                                                label="Citizens"
                                                count={userCounts.Citizens}
                                            /> */}
                                            <UserLink
                                                href="program_admin/integrators"
                                                icon={<ManageAccountsIcon size={22} />}
                                                label="Integrators"
                                                count={userCounts.Integrators}
                                            />
                                        </Grid>
                                    </Paper>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>
                </Box>
            )}
        </Layout>
    );
}

const UserLink = ({ href, icon, label, count }) => (
    <Grid item xs={6} sm={4}>
        <Link href={href} passHref>
            <Paper
                elevation={0}
                sx={{
                    cursor: "pointer",
                    padding: 2.5,
                    display: "flex",
                    alignItems: "center",
                    flexDirection: "column",
                    justifyContent: "center",
                    textAlign: "center",
                    transition: "all 0.2s ease-in-out",
                    border: "1px solid",
                    borderColor: "grey.200",
                    borderRadius: 2,
                    backgroundColor: "background.paper",
                    "&:hover": {
                        elevation: 3,
                        borderColor: "primary.main",
                        backgroundColor: "primary.50",
                        transform: "translateY(-2px)",
                        "& .user-icon": {
                            backgroundColor: "primary.main",
                            color: "white",
                        },
                        "& .user-label": {
                            color: "primary.main",
                        },
                    },
                }}
            >
                <Box
                    className="user-icon"
                    sx={{
                        width: 56,
                        height: 56,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "grey.100",
                        color: "text.secondary",
                        transition: "all 0.2s ease-in-out",
                        mb: 1.5,
                    }}
                >
                    {icon}
                </Box>
                <Typography
                    className="user-label"
                    variant="subtitle2"
                    sx={{
                        color: "text.primary",
                        fontWeight: 600,
                        fontSize: { xs: "0.875rem", md: "0.9rem" },
                        transition: "color 0.2s ease-in-out",
                        mb: 0.5,
                    }}
                >
                    {label}
                </Typography>
                <Typography
                    variant="body2"
                    sx={{
                        color: "text.secondary",
                        fontSize: "0.75rem",
                        fontWeight: 500,
                    }}
                >
                    {count.toLocaleString()} {count === 1 ? "User" : "Users"}
                </Typography>
            </Paper>
        </Link>
    </Grid>
);
