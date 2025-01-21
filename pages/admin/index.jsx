import { Box, Grid, Paper, Typography } from "@mui/material";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Layout from "../../components/Layout/Layout";
import { defaultConfig } from "../../config/default";
import { useAppContext } from "../../context/AppContext";
import AuthenticationManager from "../../lib/AuthenticationManager";
import NotificationManager from "../../lib/NotificationManager";

// Icons
import {
  AccessAlarmOutlined,
  AdminPanelSettings as AdminPanelSettingsIcon,
  FingerprintOutlined,
  ManageAccounts as ManageAccountsIcon,
  SupervisorAccount as SupervisorAccountIcon,
} from "@mui/icons-material";
import { MdGroups } from "react-icons/md";
import { PiUsersFourBold } from "react-icons/pi";
import ProgramsByDate from "../../components/Program/ProgramsByDate";
import ProgramsByStatus from "../../components/Program/ProgramsByStatus";
import VerificationSummary from "../../components/Program/VerificationSummary";
import ProgramStatusChart from "../../components/Program/ProgramStatusChart";

export default function Dashboard() {
  const { setLoading } = useAppContext();

  const [dashboardData, setDashboardData] = useState({
    programs: {
      list: [],
      numberOfPrograms: 0,
      numberOfPendingPrograms: 0,
    },
    verifications: {
      numberOfAll: 0,
      numberOfBiometric: 0,
      numberOfManual: 0,
      numberOfUnverified: 0,
      numberOfVerified: 0,
    },
    users: {
      numberOfAll: 0,
      numberOfAdmins: 0,
      numberOfProgramAdmins: 0,
      numberOfCoordinators: 0,
      numberOfViewers: 0,
      numberOfCitizens: 0,
      numberOfIntegrators: 0,
    },
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${defaultConfig.mainApi}/dashboard`, {
        headers: {
          Accept: "application/json",
          "auth-token": AuthenticationManager.getUserToken(),
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const dashboardJson = await response.json();

      setDashboardData(dashboardJson);
    } catch (error) {
      console.error("Dashboard data fetch error:", error);
      NotificationManager.notify({
        message: "Failed to load dashboard data",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const verificationData = [
    {
      name: "Biometric",
      value: dashboardData.verifications.numberOfBiometric,
      fill: "#2196F3",
    },
    {
      name: "Manual",
      value: dashboardData.verifications.numberOfManual,
      fill: "#ffc658",
    },
    {
      name: "Verified",
      value: dashboardData.verifications.numberOfVerified,
      fill: "#4CAF50",
    },
    {
      name: "Unverified",
      value: dashboardData.verifications.numberOfUnverified,
      fill: "#F44336",
    },
  ];

  // Process user counts for UserBreakdown
  const userCounts = {
    Admin: dashboardData.users.numberOfAdmins,
    ProgramAdmins: dashboardData.users.numberOfProgramAdmins,
    Coordinators: dashboardData.users.numberOfCoordinators,
    Viewers: dashboardData.users.numberOfViewers,
    Participants: dashboardData.users.numberOfCitizens,
    Integrators: dashboardData.users.numberOfIntegrators,
  };

  const style = {
    top: "50%",
    right: 0,
    transform: "translate(0, -50%)",
    lineHeight: "24px",
  };

  return (
    <Layout user_role="admin" title="Dashboard" appBarTitle="Dashboard">
      <Box mb={5}>
        <Grid container spacing={3} alignItems={"stretch"}>
          {/* Calendar Section */}
          <Grid item xs={12} md={4} lg={3} order={{ xs: 2, md: 1 }}>
            <Paper elevation={1} sx={{ height: "100%" }}>
              <ProgramsByDate programs={dashboardData.programs.list} />
            </Paper>
          </Grid>

          {/* <pre>{JSON.stringify(dashboardData.programs.list, null, 4)}</pre> */}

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
                    <Box display="flex" alignItems="center" gap={1}>
                      <AccessAlarmOutlined color="primary" />
                      <Typography variant="h6">Programs Status</Typography>
                    </Box>
                    <Typography variant="body1">
                      Total: {dashboardData.programs.numberOfPrograms}
                    </Typography>
                  </Box>
                  <ProgramStatusChart programs={dashboardData.programs.list} />
                </Paper>
              </Grid>

              {/* Users Breakdown */}
              <Grid item xs={12} lg={6}>
                <Paper elevation={1} sx={{ height: "100%", pb: 3 }}>
                  <Box display={"flex"} justifyContent={"space-between"} p={3}>
                    <Box display="flex" alignItems="center" gap={1} mb={3}>
                      <ManageAccountsIcon color="primary" />
                      <Typography variant="h6">Users Breakdown</Typography>
                    </Box>
                    Total: {dashboardData.users.numberOfAll}
                  </Box>
                  <Grid container spacing={3}>
                    <UserLink
                      href="admin/admins"
                      icon={<AdminPanelSettingsIcon size={32} />}
                      label="Admins"
                      count={userCounts.Admin}
                    />
                    <UserLink
                      href="admin/program_admins"
                      icon={<ManageAccountsIcon size={32} />}
                      label="Program Admins"
                      count={userCounts.ProgramAdmins}
                    />
                    <UserLink
                      href="admin/coordinators"
                      icon={<SupervisorAccountIcon size={32} />}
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
                      // count={userCounts.Participants}
                      count={0}
                    />
                    <UserLink
                      href="admin/integrators"
                      icon={<PiUsersFourBold size={22} />}
                      label="Integrators"
                      // count={userCounts.Integrators}
                      count={0}
                    />
                  </Grid>
                </Paper>
              </Grid>

              {/* Verification Status Chart */}
              {/* <Grid item xs={12} lg={6}>
                <Paper elevation={1} sx={{ height: "100%" }}>
                  <Box display={"flex"} justifyContent={"space-between"} p={3}>
                    <Box display="flex" alignItems="center" gap={1} mb={3}>
                      <FingerprintOutlined color="primary" />
                      <Typography variant="h6">Verification Summary</Typography>
                    </Box>
                    Total: {dashboardData.verifications.numberOfAll}
                  </Box>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadialBarChart
                      innerRadius="5%"
                      outerRadius="90%"
                      data={verificationData}
                      startAngle={180}
                      endAngle={0}
                    >
                      <RadialBar
                        minAngle={15}
                        label={{ position: "insideStart", fill: "#555" }}
                        background
                        clockWise
                        dataKey="value"
                      />
                      <Legend
                        iconSize={10}
                        width={120}
                        height={140}
                        layout="vertical"
                        verticalAlign="middle"
                        align="right"
                        wrapperStyle={style}
                      />
                      <Tooltip />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid> */}
              <Grid item xs={12} lg={6}>
                <VerificationSummary
                  verifications={dashboardData.verifications}
                />
              </Grid>

              {/* Recent Programs */}
              <Grid item xs={12} lg={6}>
                <ProgramsByStatus programs={dashboardData.programs.list} />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Box>
    </Layout>
  );
}

// const ProgramStatusChart = ({ programs }) => {
//   const getCurrentStatus = (program) => {
//     const now = new Date();
//     const startDate = new Date(program.startDate);
//     const endDate = new Date(program.endDate);

//     if (program.status === "REJECTED") {
//       return "rejected";
//     }

//     if (program.isClosed && program.status === "APPROVED") {
//       return "completed";
//     }

//     if (program.status === "PENDING") {
//       if (startDate > now) {
//         return "pending";
//       }
//       return "notApproved";
//     }

//     if (program.status === "APPROVED") {
//       if (startDate <= now && endDate >= now) {
//         return "ongoing";
//       }
//       if (endDate < now) {
//         return "completed";
//       }
//       if (startDate > now) {
//         return "upcoming";
//       }
//     }

//     return "other";
//   };

//   const processData = () => {
//     const statusCounts = programs.reduce((acc, program) => {
//       const status = getCurrentStatus(program);
//       acc[status] = (acc[status] || 0) + 1;
//       return acc;
//     }, {});

//     return [
//       {
//         group: "Status",
//         approved: statusCounts.completed || 0,
//         rejected: statusCounts.rejected || 0,
//         pending: statusCounts.pending || 0,
//         expired: statusCounts.notApproved || 0,
//         unresolved: 0,
//       },
//       {
//         group: "Date",
//         open_approved: statusCounts.upcoming || 0,
//         open_rejected: 0,
//         closed_approved: statusCounts.completed || 0,
//         closed_rejected: statusCounts.rejected || 0,
//         ongoing_approved: statusCounts.ongoing || 0,
//         ongoing_rejected: 0,
//       },
//     ];
//   };

//   return (
//     <ResponsiveContainer width="100%" height={360}>
//       <BarChart
//         data={processData()}
//         margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
//       >
//         <CartesianGrid strokeDasharray="3 3" />
//         <XAxis dataKey="group" />
//         <YAxis />
//         <Tooltip />
//         {/* <Legend /> */}

//         <Bar
//           dataKey="approved"
//           stackId="status"
//           name="Approved"
//           fill="#4CAF50"
//         />
//         <Bar
//           dataKey="rejected"
//           stackId="status"
//           name="Rejected"
//           fill="#F44336"
//         />
//         <Bar
//           dataKey="pending"
//           stackId="status1"
//           name="Pending"
//           fill="#FFC107"
//         />
//         <Bar
//           dataKey="expired"
//           stackId="status1"
//           name="Expired"
//           fill="#FF9800"
//         />
//         <Bar
//           dataKey="unresolved"
//           stackId="status1"
//           name="Unresolved"
//           fill="#9E9E9E"
//         />

//         {/* Date Group Bars */}
//         <Bar
//           dataKey="open_approved"
//           stackId="open"
//           name="Open (Approved)"
//           fill="#2196F3"
//         />
//         <Bar
//           dataKey="open_rejected"
//           stackId="open"
//           name="Open (Rejected)"
//           fill="#F44336"
//         />
//         <Bar
//           dataKey="closed_approved"
//           stackId="closed"
//           name="Closed (Approved)"
//           fill="#4CAF50"
//         />
//         <Bar
//           dataKey="closed_rejected"
//           stackId="closed"
//           name="Closed (Rejected)"
//           fill="#F44336"
//         />
//         <Bar
//           dataKey="ongoing_approved"
//           stackId="ongoing"
//           name="Ongoing (Approved)"
//           fill="#9C27B0"
//         />
//         <Bar
//           dataKey="ongoing_rejected"
//           stackId="ongoing"
//           name="Ongoing (Rejected)"
//           fill="#F44336"
//         />
//       </BarChart>
//     </ResponsiveContainer>
//   );
// };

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

