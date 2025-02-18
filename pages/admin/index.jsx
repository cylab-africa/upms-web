import { Box, CircularProgress, Grid, Paper, Typography } from "@mui/material";
import Link from "next/link";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import Layout from "../../components/Layout/Layout";
import { useAppContext } from "../../context/AppContext";
import { selectCurrentRole } from "../../lib/features/auth/authSlice";
import {
    AccessAlarmOutlined,
    AdminPanelSettings as AdminPanelSettingsIcon,
    ManageAccounts as ManageAccountsIcon,
    PeopleOutlineOutlined,
    SupervisorAccount as SupervisorAccountIcon,
} from "@mui/icons-material";
import { MdGroups } from "react-icons/md";
import { PiUsersFourBold } from "react-icons/pi";
import ProgramsByDate from "../../components/Program/ProgramsByDate";
import ProgramsByStatus from "../../components/Program/ProgramsByStatus";
import ProgramStatusChart from "../../components/Program/ProgramStatusChart";
import VerificationSummary from "../../components/Program/VerificationSummary";
import { useGetDashboardDataQuery } from "../../lib/features/dashboard/dashboardSlice";
import { useRouter } from "next/router";

export default function Dashboard() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const { data: dashboardData, isLoading: isDashboardDataLoading } =
        useGetDashboardDataQuery();

    // Process user counts for UserBreakdown
    const userCounts = {
        Admin: dashboardData?.users?.numberOfAdmins ?? 0,
        ProgramAdmins: dashboardData?.users?.numberOfProgramAdmins ?? 0,
        Coordinators: dashboardData?.users?.numberOfCoordinators ?? 0,
        Viewers: dashboardData?.users?.numberOfViewers ?? 0,
        Participants: dashboardData?.citizens?.numberOfAll ?? 0,
        Integrators: dashboardData?.integrators?.numberOfAll ?? 0,
    };

    useEffect(() => {
        if (role !== "admin") {
            router.push("/");
            return;
        }

        setLoading(isDashboardDataLoading);
    }, [role, isDashboardDataLoading, router, setLoading]);

    return (
        <Layout user_role={role} title="Dashboard" appBarTitle="Dashboard">
            {!dashboardData || isDashboardDataLoading ? (
                <Box
                    display={"flex"}
                    justifyContent={"center"}
                    alignItems={"center"}
                >
                    <CircularProgress />
                </Box>
            ) : (
                <Box mb={5} pt={2}>
                    <Grid container spacing={3} alignItems={"stretch"}>
                        {/* Calendar Section */}
                        <Grid
                            item
                            xs={12}
                            md={4}
                            lg={3}
                            order={{ xs: 2, md: 1 }}
                        >
                            <Paper elevation={1} sx={{ height: "100%" }}>
                                <ProgramsByDate
                                    programs={dashboardData?.programs?.list}
                                />
                            </Paper>
                        </Grid>

                        {/* Charts Section */}
                        <Grid
                            item
                            xs={12}
                            md={8}
                            lg={9}
                            order={{ xs: 1, md: 2 }}
                        >
                            <Grid container spacing={3} alignItems="stretch">
                                {/* Programs Status Section */}
                                <Grid item xs={12} lg={6}>
                                    <Paper
                                        elevation={1}
                                        sx={{ height: "100%" }}
                                    >
                                        <Box
                                            display={"flex"}
                                            justifyContent={"space-between"}
                                            p={3}
                                            mb={3}
                                        >
                                            <Box
                                                display="flex"
                                                alignItems="center"
                                                gap={1}
                                            >
                                                <AccessAlarmOutlined color="primary" />
                                                <Typography variant="h6">
                                                    Programs Status
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        display: "inline-block",
                                                        padding: "2px 10px",
                                                        mt: 1,
                                                        backgroundColor:
                                                            "grey.300",
                                                        color: "text.secondary",
                                                        borderRadius: "20px",
                                                    }}
                                                >
                                                    Total:{" "}
                                                    {
                                                        dashboardData.programs
                                                            .numberOfPrograms
                                                    }
                                                </Typography>
                                            </Box>
                                        </Box>
                                        {/* <pre>{JSON.stringify(dashboardData.programs, null, 4)}</pre> */}
                                        {dashboardData.programs
                                            .numberOfPrograms > 0 ? (
                                            <ProgramStatusChart
                                                programs={
                                                    dashboardData.programs
                                                }
                                            />
                                        ) : (
                                            <Typography
                                                align="center"
                                                color="text.secondary"
                                            >
                                                No Programs Found
                                            </Typography>
                                        )}
                                    </Paper>
                                </Grid>

                                {/* Users Breakdown */}
                                <Grid item xs={12} lg={6}>
                                    <Paper
                                        elevation={1}
                                        sx={{ height: "100%", pb: 3 }}
                                    >
                                        <Box
                                            display={"flex"}
                                            justifyContent={"space-between"}
                                            p={3}
                                        >
                                            <Box
                                                display="flex"
                                                alignItems="center"
                                                gap={1}
                                                mb={3}
                                            >
                                                <PeopleOutlineOutlined color="primary" />
                                                <Typography variant="h6">
                                                    Users Breakdown
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        display: "inline-block",
                                                        padding: "2px 10px",
                                                        mt: 1,
                                                        backgroundColor:
                                                            "grey.300",
                                                        color: "text.secondary",
                                                        borderRadius: "20px",
                                                    }}
                                                >
                                                    Total:{" "}
                                                    {
                                                        dashboardData.users
                                                            .numberOfAll
                                                    }
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Grid container spacing={3}>
                                            <UserLink
                                                href="admin/admins"
                                                icon={
                                                    <AdminPanelSettingsIcon
                                                        size={32}
                                                    />
                                                }
                                                label="Admins"
                                                count={userCounts.Admin}
                                            />
                                            <UserLink
                                                href="admin/program_admins"
                                                icon={
                                                    <ManageAccountsIcon
                                                        size={32}
                                                    />
                                                }
                                                label="Program Admins"
                                                count={userCounts.ProgramAdmins}
                                            />
                                            <UserLink
                                                href="admin/coordinators"
                                                icon={
                                                    <SupervisorAccountIcon
                                                        size={32}
                                                    />
                                                }
                                                label="Coordinators"
                                                count={userCounts.Coordinators}
                                            />

                                            <UserLink
                                                href="admin/viewers"
                                                icon={<MdGroups size={32} />}
                                                label="Viewers"
                                                count={userCounts.Viewers}
                                            />
                                            <UserLink
                                                href="admin/participants"
                                                icon={
                                                    <PiUsersFourBold
                                                        size={22}
                                                    />
                                                }
                                                label="Citizens"
                                                count={userCounts.Participants}
                                                // count={0}
                                            />
                                            <UserLink
                                                href="admin/integrators"
                                                icon={
                                                    <ManageAccountsIcon
                                                        size={22}
                                                    />
                                                }
                                                label="Integrators"
                                                count={userCounts.Integrators}
                                            />
                                        </Grid>
                                    </Paper>
                                </Grid>

                                <Grid item xs={12} lg={6}>
                                    <VerificationSummary
                                        verifications={
                                            dashboardData.verifications
                                        }
                                    />
                                </Grid>

                                {/* Recent Programs */}
                                <Grid item xs={12} lg={6}>
                                    <ProgramsByStatus
                                        programs={dashboardData.programs.list}
                                    />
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
            <Box
                sx={{
                    cursor: "pointer",
                    color: "primary.main",
                    "&:hover": { color: "primary.main" },
                    padding: 2,
                    display: "flex",
                    alignItems: "center",
                    flexDirection: "column",
                    justifyContent: "center",
                }}
            >
                <Box
                    sx={{
                        width: "60px",
                        height: "60px",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "#f5f5f5",
                        border: "1px solid #ddd",
                    }}
                >
                    {icon}
                </Box>
                <Typography
                    variant="subtitle2"
                    mt={1.4}
                    sx={{
                        color: "#333",
                        fontSize: { xs: "0.9rem", md: "1rem" },
                    }}
                >
                    {label}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                    {count} Users
                </Typography>
            </Box>
        </Link>
    </Grid>
);
