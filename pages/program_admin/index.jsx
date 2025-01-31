// import {
//   Box,
//   Typography,
//   Divider,
//   Grid,
//   Accordion,
//   AccordionSummary,
//   AccordionDetails,
// } from "@mui/material";
// import DashboardCard from "../../components/DashboardCard/DashboardCard";
// import Layout from "../../components/Layout/Layout";
// import styles from "./styles/Index.module.scss";
// import SimpleTable from "../../components/Table/SimpleTable";
// import { useRouter } from "next/router";
// import AuthenticationManager from "../../lib/AuthenticationManager";
// import { useEffect } from "react";
// import { useAppContext } from "../../context/AppContext";
// import { defaultConfig } from "../../config/default";
// import { useState } from "react";
// import NotificationManager from "../../lib/NotificationManager";
// import EventIcon from "@mui/icons-material/Event";
// import PendingRoundedIcon from "@mui/icons-material/PendingRounded";
// import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
// import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
// import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
// import DataTable from "../../components/DataTable/DataTable";
// import PillBadge from "../../components/PillBadge";
// import { TbCalendarEvent } from "react-icons/tb";

// export default function Dashboard() {
//   const router = useRouter();
//   const [events, setEvents] = useState([]);
//   const [eventCount, setEventCount] = useState("");
//   const [eventApprovedCount, setEventApprovedCount] = useState("");
//   const [eventRejectedCount, setEventRejectedCount] = useState("");
//   const [eventPendingCount, setEventPendingCount] = useState("");
//   const { setLoading } = useAppContext();

//   const fetchEvents = async () => {
//     try {
//       const response = await fetch(defaultConfig.mainApi + "/programs", {
//         method: "GET",
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/json",
//           "auth-token": AuthenticationManager.getUserToken(),
//         },
//       });

//       const res = await response.json();
//       const length = res.data.length;
//       setEventCount(length);

//       const statusCounts = res.data.reduce((acc, obj) => {
//         const status = obj.status;
//         acc[status] = (acc[status] || 0) + 1;
//         return acc;
//       }, {});

//       if (!statusCounts.hasOwnProperty("APPROVED")) {
//         statusCounts.APPROVED = 0;
//       }

//       if (!statusCounts.hasOwnProperty("REJECTED")) {
//         statusCounts.REJECTED = 0;
//       }

//       if (!statusCounts.hasOwnProperty("PENDING")) {
//         statusCounts.PENDING = 0;
//       }

//       setEventApprovedCount(statusCounts.APPROVED);
//       setEventRejectedCount(statusCounts.REJECTED);
//       setEventPendingCount(statusCounts.PENDING);

//       let recent = res.data.slice(length - 10, length);
//       recent = recent.map((item) => ({
//         ...item,
//         attendees: item.attendees_number,
//       }));
//       setEvents(recent);
//       return true;
//     } catch (err) {
//       console.log(err);
//       return false;
//     }
//   };

//   useEffect(() => {
//     const user = AuthenticationManager.getLoggedUser();
//     if (!user || user.role !== "event_admin") {
//       AuthenticationManager.deleteSavedUser();
//       router.push("/");
//     }

//     if (fetchEvents()) {
//       setLoading(false);
//     } else {
//       setLoading(false);
//       NotificationManager.notify({
//         message: "Failed to fetch programs from server",
//       });
//     }

//     return function cleanup() {
//       setLoading(true);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [router]);

//   const headCells = [
//     {
//       field: "name",
//       headerName: "Name",
//       width: 300,
//       headerAlign: "left",
//       align: "left",
//     },
//     {
//       field: "createdAt",
//       headerName: "Date Created",
//       width: 300,
//       align: "center",
//       headerAlign: "center",
//     },
//     {
//       field: "set_date",
//       headerName: "Start date",
//       width: 300,
//       align: "center",
//       headerAlign: "center",
//     },
//     {
//       field: "expiry_date",
//       headerName: "End date",
//       width: 200,
//       headerAlign: "center",
//       align: "center",
//     },
//     // { field: 'attendees', headerName: 'No. of Attendees', width: 200,  headerAlign: 'center', align: 'center', },
//   ];

//   return (
//     <Layout
//       user_role="event_admin"
//       appBarTitle="Overview"
//       title={"Event Admin"}
//     >
//       <Box
//         component="section"
//         sx={{ display: { xs: "none", md: "block" }, mb: 4 }}
//       >
//         <Grid container spacing={2}>
//           <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
//             <DashboardCard
//               className={styles.Card}
//               number={eventCount}
//               text="Programs"
//               Icon={<EventIcon />}
//               link={"/program_admin/programs"}
//             />
//           </Grid>
//           <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
//             <DashboardCard
//               className={styles.Card}
//               number={eventApprovedCount}
//               text="Approved"
//               Icon={<CheckCircleRoundedIcon color="success" />}
//               link={"/program_admin/programs"}
//             />
//           </Grid>
//           <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
//             <DashboardCard
//               className={styles.Card}
//               number={eventRejectedCount}
//               text="Rejected"
//               Icon={<CancelRoundedIcon sx={{ color: "red" }} />}
//               link={"/program_admin/programs"}
//             />
//           </Grid>
//           <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
//             <DashboardCard
//               className={styles.Card}
//               number={eventPendingCount}
//               text="Pending"
//               Icon={<PendingRoundedIcon color="action" />}
//               link={"/program_admin/programs"}
//             />
//           </Grid>
//         </Grid>
//       </Box>

//       <Box
//         component={"section"}
//         sx={{ display: { xs: "block", md: "none" }, mb: 2 }}
//       >
//         <Accordion>
//           <AccordionSummary
//             expandIcon={<ArrowDownwardIcon />}
//             aria-controls="panel1-content"
//             id="panel1-header"
//           >
//             <Typography
//               variant="body2"
//               sx={{ fontWeight: 600 }}
//               color={"primary"}
//             >
//               {" "}
//               View Details
//             </Typography>
//           </AccordionSummary>
//           <AccordionDetails>
//             <Grid container>
//               <Grid item>
//                 <PillBadge
//                   number={eventCount}
//                   text="Programs"
//                   Icon={<TbCalendarEvent size={20} />}
//                 />
//               </Grid>
//               <Grid item>
//                 <PillBadge
//                   number={eventApprovedCount}
//                   text="Approved"
//                   Icon={<CheckCircleRoundedIcon size={20} color="success" />}
//                 />
//               </Grid>
//               <Grid item>
//                 <PillBadge
//                   number={eventRejectedCount}
//                   text="Rejected"
//                   Icon={<CancelRoundedIcon size={20} sx={{ color: "red" }} />}
//                 />
//               </Grid>
//               <Grid item>
//                 <PillBadge
//                   number={eventPendingCount}
//                   text="Pending"
//                   Icon={<PendingRoundedIcon size={20} />}
//                 />
//               </Grid>
//             </Grid>
//           </AccordionDetails>
//         </Accordion>
//       </Box>
//       <Box component={"section"} className={styles.TableSection}>
//         <Typography variant="h5" sx={{ mb: 1.5 }}>
//           Recent Programs
//         </Typography>
//         <DataTable
//           title={"Event Admin"}
//           columns={headCells}
//           rows={events}
//           pageSize={10}
//           height={"60vh"}
//         />
//       </Box>
//     </Layout>
//   );
// }

import { Box, Grid, Paper, Typography } from "@mui/material";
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
        if (role !== "event_admin") {
            router.push("/");
            return;
        }

        setLoading(isDashboardDataLoading);
    }, [role, isDashboardDataLoading, router, setLoading]);

    if (!dashboardData) {
        return null; // Or a loading spinner
    }

    return (
        <Layout user_role={role} title="Dashboard" appBarTitle="Dashboard">
            <Box mb={5}>
                <Grid container spacing={3} alignItems={"stretch"}>
                    {/* Calendar Section */}
                    <Grid item xs={12} md={4} lg={3} order={{ xs: 2, md: 1 }}>
                        <Paper elevation={1} sx={{ height: "100%" }}>
                            <ProgramsByDate
                                programs={dashboardData.programs.list}
                            />
                        </Paper>
                    </Grid>

                    {/* <pre>{JSON.stringify(dashboardData, null, 4)}</pre> */}

                    {/* Charts Section */}
                    <Grid item xs={12} md={8} lg={9} order={{ xs: 1, md: 2 }}>
                        <Grid container spacing={3} alignItems="stretch">
                            {/* Programs Status Section */}
                            <Grid item xs={12} lg={6}>
                                <Paper elevation={1} sx={{ height: "100%" }}>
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
                                                    backgroundColor: "grey.300",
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
                                    {dashboardData.programs.numberOfPrograms >
                                    0 ? (
                                        <ProgramStatusChart
                                            programs={
                                                dashboardData.programs.list
                                            }
                                        />
                                    ) : (
                                        <Typography
                                            px={3}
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
                                                    backgroundColor: "grey.300",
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
                                                <ManageAccountsIcon size={32} />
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
                                            icon={<PiUsersFourBold size={22} />}
                                            label="Citizens"
                                            count={userCounts.Participants}
                                            // count={0}
                                        />
                                        <UserLink
                                            href="admin/integrators"
                                            icon={
                                                <ManageAccountsIcon size={22} />
                                            }
                                            label="Integrators"
                                            count={userCounts.Integrators}
                                        />
                                    </Grid>
                                </Paper>
                            </Grid>

                            <Grid item xs={12} lg={6}>
                                <VerificationSummary
                                    verifications={dashboardData.verifications}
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
