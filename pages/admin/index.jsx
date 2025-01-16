import { Box, Divider, Grid, Paper, Stack, Typography } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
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
  ManageAccounts as ManageAccountsIcon,
  SupervisorAccount as SupervisorAccountIcon,
} from "@mui/icons-material";
import { CalendarIcon } from "@mui/x-date-pickers";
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
      const [programRes, userRes, reportRes, citizensRes] = await Promise.all([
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
        fetch(`${defaultConfig.mainApi}/links`, {
          headers: {
            Accept: "application/json",
            "auth-token": AuthenticationManager.getUserToken(),
          },
        }),
      ]);

      const programJson = await programRes.json();
      const userJson = await userRes.json();
      const reportJson = await reportRes.json();
      const citizenJson = await citizensRes.json();

      // Handle programs
      const programs = programJson.data || [];
      setUpcomingPrograms(programs);

      // Handle program status
      const calculateProgramStatus = (programs) => {
        const now = new Date();

        return [
          {
            name: "Upcoming",
            value: programs.filter(
              (p) => new Date(p.startDate) > now && !p.isClosed
            ).length,
          },
          {
            name: "Ongoing",
            value: programs.filter(
              (p) =>
                new Date(p.startDate) <= now &&
                new Date(p.endDate) >= now &&
                !p.isClosed
            ).length,
          },
          {
            name: "Completed",
            value: programs.filter((p) => p.isClosed).length,
          },
          {
            name: "Pending Approval",
            value: programs.filter(
              (p) =>
                p.status === "PENDING" &&
                new Date(p.startDate) > now &&
                !p.isClosed
            ).length,
          },
          {
            name: "Rejected",
            value: programs.filter((p) => p.status === "REJECTED").length,
          },
        ];
      };

      setProgramData(calculateProgramStatus(programs));

      // Handle users
      const users = userJson.data || [];
      const citizens = citizenJson.data || [];
      setUserCounts({
        Admin: users.filter((user) => user.role === "admin").length,
        Coordinators: users.filter((user) => user.role === "coordinator")
          .length,
        ProgramAdmins: users.filter((user) => user.role === "event_admin")
          .length,
        Viewers: users.filter((user) => user.role === "viewer").length,
        Participants: citizens.length,
      });

      // Handle verification data
      setVerificationData([
        { name: "Biometric", value: reportJson.biometric, fill: "#2196F3" },
        { name: "Manual", value: reportJson.manual, fill: "#ffc658" },
        { name: "Verified", value: reportJson.verified, fill: "#4CAF50" },
        { name: "Unverified", value: reportJson.unverified, fill: "#F44336" },
        {
          name: "Total Users",
          value: reportJson.verified + reportJson.unverified,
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

  const COLORS = ["#ffc658", "#83a6ed", "#4CAF50", "#2196F3", "#F44336"];

  const style = {
    top: "50%",
    right: 0,
    transform: "translate(0, -50%)",
    lineHeight: "24px",
  };

  return (
    <Layout user_role="admin" title="Dashboard" appBarTitle="Dashboard">
      <Box>
        <Grid container spacing={3}>
          {/* Calendar */}
          <Grid item xs={12} height={'100%'} lg={4}>
            <Paper className={styles.Card} elevation={1}>
              <Typography variant="h6" p={3}>
                Calendar
              </Typography>
              <Box>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateCalendar
                    sx={{
                      width: "100%",
                    }}
                  />
                </LocalizationProvider>
              </Box>

              <UpcomingEvents upcomingPrograms={upcomingPrograms} />
            </Paper>
          </Grid>

          {/* <pre>{JSON.stringify(upcomingPrograms, null, 4)}</pre> */}

          {/* Charts Section */}
          <Grid item xs={12} lg={8}>
            <Grid container spacing={3}>
              {/* Programs Status Pie Chart */}
              <Grid item xs={12} height={'100%'} lg={6}>
                <Paper className={styles.Card} elevation={1}>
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
                    Total Programs: {upcomingPrograms.length}
                  </Box>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={programData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        innerRadius={40}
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
              </Grid>

              {/* Users Breakdown */}
              <Grid item xs={12} height={'100%'} lg={6}>
                <Paper className={styles.Card} elevation={1}>
                  <Typography variant="h6" p={3}>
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

const UpcomingEvents = ({ upcomingPrograms }) => {
  const today = new Date();

  // Filter for only upcoming events
  const filteredEvents = upcomingPrograms
    .filter((event) => new Date(event.startDate) >= today)
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
    .slice(0, 10);

  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <>
      <Typography variant="h6" p={3}>
        Upcoming Programs
      </Typography>
      <Box
        sx={{
          px: 3,
          pb: 3,
          height: "360px", 
          overflowY: "auto",
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          "&::-webkit-scrollbar-track": {
            background: "#f1f1f1",
            borderRadius: "10px",
          },
          "&::-webkit-scrollbar-thumb": {
            background: "#888",
            borderRadius: "10px",
          },
          "&::-webkit-scrollbar-thumb:hover": {
            background: "#555",
          },
        }}
      >
        {filteredEvents.length > 0 ? (
          filteredEvents.map((event, index) => (
            <Link
              href={`/admin/programs/${event._id}`}
              key={event._id}
              passHref
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <Box
                mb={2}
                sx={{
                  cursor: "pointer",
                  transition: "all 0.2s ease-in-out",
                  "&:hover": {
                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                    // transform: "translateX(8px)",
                    borderRadius: 1,
                  },
                  padding: 1,
                }}
              >
                <Box display="flex" alignItems="center" gap={2}>
                  <Box
                    sx={{
                      minWidth: "70px",
                      textAlign: "center",
                      backgroundColor: "primary.main",
                      color: "white",
                      borderRadius: 1,
                      p: 1,
                    }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: "medium" }}>
                      {formatTime(event.startDate)}
                    </Typography>
                  </Box>
                  <Box flex={1}>
                    <Typography
                      variant="body1"
                      fontWeight={500}
                      sx={{
                        color: "primary.main",
                        transition: "color 0.2s ease-in-out",
                        "&:hover": {
                          color: "primary.dark",
                        },
                      }}
                    >
                      {event.name}
                    </Typography>
                    <Typography variant="body2" py={1} color="text.secondary">
                      {new Date(event.startDate).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </Typography>
                  </Box>
                </Box>
                <Divider sx={{ mt: 2 }} />
              </Box>
            </Link>
          ))
        ) : (
          <Typography color="text.secondary">No upcoming programs</Typography>
        )}
      </Box>
    </>
  );
};
