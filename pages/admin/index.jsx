import { Box, Divider, Grid, Paper, Stack, Typography } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
  RadialBarChart,
  RadialBar,
} from "recharts";
import Layout from "../../components/Layout/Layout";
import { defaultConfig } from "../../config/default";
import { useAppContext } from "../../context/AppContext";
import AuthenticationManager from "../../lib/AuthenticationManager";
import NotificationManager from "../../lib/NotificationManager";
import styles from "./styles/Index.module.scss";

// Icons
import {
  AdminPanelSettings as AdminPanelSettingsIcon,
  ChevronRightOutlined,
  ManageAccounts as ManageAccountsIcon,
  SupervisorAccount as SupervisorAccountIcon,
} from "@mui/icons-material";
import { MdGroups } from "react-icons/md";
import { PiUsersFourBold } from "react-icons/pi";

export default function Dashboard() {
  const { setLoading } = useAppContext();
  const [programData, setProgramData] = useState([]);
  const [verificationData, setVerificationData] = useState([]);
  const [upcomingPrograms, setUpcomingPrograms] = useState([]);
  const [userCounts, setUserCounts] = useState({
    Admin: 0,
    Coordinators: 0,
    ProgramAdmins: 0,
    Viewers: 0,
    Participants: 0,
    Integrators: 0,
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [programRes, userRes, reportRes] = await Promise.all([
        fetch(`${defaultConfig.mainApi}/programs`, {
          headers: {
            Accept: "application/json",
            "auth-token": AuthenticationManager.getUserToken(),
          },
        }),
        fetch(`${defaultConfig.mainApi}/users`, {
          headers: {
            Accept: "application/json",
            "auth-token": AuthenticationManager.getUserToken(),
          },
        }),
        fetch(`${defaultConfig.mainApi}/reports`, {
          headers: {
            Accept: "application/json",
            "auth-token": AuthenticationManager.getUserToken(),
          },
        }),
      ]);

      const programJson = await programRes.json();
      const userJson = await userRes.json();
      const reportJson = await reportRes.json();

      // Handle programs
      const programs = programJson.data || [];
      setUpcomingPrograms(
        programs
          .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
          .slice(0, 10)
      );

      setProgramData([
        {
          name: "Pending",
          value: programs.filter((p) => p.status === "PENDING").length,
        },
        {
          name: "Rejected",
          value: programs.filter((p) => p.status === "REJECTED").length,
        },
        {
          name: "Approved",
          value: programs.filter((p) => p.status === "APPROVED").length,
        },
      ]);

      // Handle users
      const users = userJson.data || [];
      setUserCounts({
        Admin: users.filter((user) => user.role === "admin").length,
        Coordinators: users.filter((user) => user.role === "coordinator")
          .length,
        ProgramAdmins: users.filter((user) => user.role === "event_admin")
          .length,
        Viewers: users.filter((user) => user.role === "viewer").length,
        Participants: users.length,
      });

      // Handle verification data
      setVerificationData([
        { name: "Biometric", value: reportJson.biometric, fill: "#d0ed57" },
        { name: "Manual", value: reportJson.manual, fill: "#ffc658" },
        { name: "Verified", value: reportJson.verified, fill: "#a4de6c" },
        { name: "Unverified", value: reportJson.unverified, fill: "#8dd1e1" },
        {
          name: "Total",
          value:
            reportJson.verified +
            reportJson.unverified +
            reportJson.biometric +
            reportJson.manual,
          fill: "#83a6ed",
        },
      ]);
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

  const COLORS = ["#d0ed57", "#83a6ed", "#ffc658"];
  
const style = {
  top: '50%',
  right: 0,
  transform: 'translate(0, -50%)',
  lineHeight: '24px',
};

  return (
    <Layout user_role="admin" title="Dashboard" appBarTitle="Overview">
      <Box>
        <Grid container spacing={3}>
          {/* Calendar */}
          <Grid item xs={12} lg={3}>
            <Paper className={styles.Card} elevation={1}>
              <Typography variant="h6" p={3}>
                Calendar
              </Typography>
              <Box sx={{ display: "flex", justifyContent: "left" }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateCalendar
                    sx={{
                      width: "600px",
                      fontSize: "1rem",
                      maxWidth: "1050px",
                    }}
                  />
                </LocalizationProvider>
              </Box>

              <Typography variant="h6" p={3}>
                Upcoming Programs
              </Typography>
              <Box sx={{ px: 3, pb: 3 }}>
                {upcomingPrograms.length > 0 ? (
                  upcomingPrograms.map((event, index) => (
                    <Box key={index} mb={2}>
                      <Typography variant="body1" fontWeight={500}>
                        {event.name}
                      </Typography>
                      <Typography variant="body2" py={1} color="text.secondary">
                        {new Date(event.startDate).toDateString()}
                      </Typography>
                      <Divider />
                    </Box>
                  ))
                ) : (
                  <Typography color="text.secondary">
                    No upcoming programs
                  </Typography>
                )}
              </Box>
            </Paper>
          </Grid>

          {/* Charts Section */}
          <Grid item xs={12} lg={9}>
            <Grid container spacing={3}>
              {/* Programs Status Pie Chart */}
              <Grid item xs={12} lg={6}>
                <Paper className={styles.Card} elevation={3}>
                  <Typography variant="h6" p={3}>
                    Programs Status
                  </Typography>
                  <Box
                    display={"flex"}
                    justifyContent={"flex-start"}
                    px={3}
                    py={2}
                    backgroundColor={"#f5f5f5"}
                    mb={2}
                  >
                    Total Programs:{" "}
                    {programData.reduce((acc, curr) => acc + curr.value, 0)}
                  </Box>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={programData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        innerRadius={50}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {programData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend
                        layout="vertical"
                        verticalAlign="middle"
                        align="right"
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </Paper>

                {/* Verification Status Radial Bar Chart */}
                <Paper className={styles.Card} elevation={1} sx={{ mt: 3 }}>
                  <Typography variant="h6" p={3}>
                    Verification Status
                  </Typography>

                  <ResponsiveContainer width="100%" height={300} >
                    <RadialBarChart
                      innerRadius="5%"
                      outerRadius="90%"
                      data={verificationData}
                      startAngle={360}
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
              </Grid>

              {/* Users Breakdown */}
              <Grid item xs={12} lg={6}>
                <Paper className={styles.Card} elevation={1}>
                  <Typography variant="h6" p={3} pb={2}>
                    Users Breakdown
                  </Typography>

                  <Box
                    display={"flex"}
                    justifyContent={"flex-start"}
                    px={3}
                    py={2}
                    backgroundColor={"#f5f5f5"}
                    mb={2}
                  >
                    Total Users:{" "}
                    {userCounts.Participants +
                      userCounts.Admin +
                      userCounts.Coordinators +
                      userCounts.ProgramAdmins +
                      userCounts.Viewers}
                  </Box>
                  <Stack spacing={1} sx={{ px: 3, pb: 2 }}>
                    <Box display={"flex"} justifyContent={"space-between"}>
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
                    </Box>
                    <Box display={"flex"} justifyContent={"space-between"}>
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
                      />
                      <UserLink
                        href="admin/integrators"
                        icon={<PiUsersFourBold size={22} />}
                        label="Integrators"
                        count={0}
                      />
                    </Box>
                  </Stack>
                </Paper>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Box>
    </Layout>
  );
}

const UserLink = ({ href, icon, label, count }) => (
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
        }}
      >
        {icon}
      </Box>
      <Typography
        variant="subtitle2"
        sx={{
          color: "#333",
          fontSize: "1rem",
        }}
      >
        {label}
      </Typography>
      <Typography variant="body2" color="textSecondary">
        {count} Users
      </Typography>
    </Box>
  </Link>
);
