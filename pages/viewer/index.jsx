import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Divider,
  Grid,
  Typography,
} from "@mui/material";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import Layout from "../../components/Layout/Layout";
import styles from "./styles/Index.module.scss";
import UserIcon from "@mui/icons-material/SupervisorAccount";
import { useRouter } from "next/router";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { useEffect } from "react";
import { useAppContext } from "../../context/AppContext";
import { defaultConfig } from "../../config/default";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import DataTable from "../../components/DataTable/DataTable";

import { TbCalendarEvent } from "react-icons/tb";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import EventIcon from "@mui/icons-material/Event";
import PendingRoundedIcon from "@mui/icons-material/PendingRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { MdGroups } from "react-icons/md";
import PillBadge from "../../components/PillBadge";

export default function Dashboard() {
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [eventCount, setEventCount] = useState("");
  const [adminCount, setAdminCount] = useState("");
  const [coordinatorCount, setCoordinatorCount] = useState("");
  const [viewerCount, setViewerCount] = useState("");

  const { setLoading } = useAppContext();

  const fetchEvents = async () => {
    try {
      const response = await fetch(defaultConfig.mainApi + "/programs", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "auth-token": AuthenticationManager.getUserToken(),
        },
      });
      const res = await response.json();
      const length = res.data.length;
      setEventCount(length);

      let recent = res.data.slice(length - 5, length);
      recent.sort(
        (a, b) => new Date(b.created_date) - new Date(a.created_date)
      );

      recent = recent.map((item) => ({
        ...item,
        attendees: item.attendees_number,
      }));

      setEvents(recent);
      return true;
    } catch (err) {
      console.log(err);
      return false;
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(defaultConfig.mainApi + "/users", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "auth-token": AuthenticationManager.getUserToken(),
        },
      });

      const res = await response.json();

      const admins = res.data.filter((row) => row.role === "admin");
      const coordinators = res.data.filter((row) => row.role === "coordinator");
      const viewers = res.data.filter((row) => row.role === "viewer");

      setAdminCount(admins.length);
      setCoordinatorCount(coordinators.length);
      setViewerCount(viewers.length);
      return true;
    } catch (err) {
      console.log(err);
      return false;
    }
  };

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "viewer") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }
    if (fetchEvents()) {
      setLoading(false);
    } else {
      setLoading(false);
      NotificationManager.notify({ message: "Failed to fetch programs" });
    }
    if (fetchUsers()) {
      setLoading(false);
    } else {
      setLoading(false);
      NotificationManager.notify({ message: "Failed to fetch users data" });
    }

    return function cleanup() {
      setLoading(true);
    };
  }, [router]);

  const headCells = [
    { field: "name", headerName: "Name", width: 300 },
    {
      field: "createdAt",
      headerName: "Date Created",
      width: 300,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "set_date",
      headerName: "Start date",
      width: 300,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "expiry_date",
      headerName: "End date",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    // { field: 'attendees', headerName: 'No. of Attendees', width: 200 },
  ];

  return (
    <Layout user_role="viewer" appBarTitle="Viewers" title={"Viewers"}>
      <Box
        component="section"
        sx={{ display: { xs: "none", md: "block" }, mb: 4 }}
      >
        <Grid container spacing={2}>
          <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
            <DashboardCard
              className={styles.Card}
              number={eventCount}
              text="Programs"
              Icon={<EventIcon />}
              link={"/viewer/programs"}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
            <DashboardCard
              className={styles.Card}
              number={adminCount}
              text="Admins"
              Icon={<AdminPanelSettingsIcon />}
              link={"/viewer/admins"}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
            <DashboardCard
              className={styles.Card}
              number={coordinatorCount}
              text="Coordinators"
              Icon={<UserIcon />}
              link={"/viewer/coordinators"}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
            <DashboardCard
              className={styles.Card}
              number={viewerCount}
              text="Viewers"
              Icon={<MdGroups />}
              link={"/viewer/viewers"}
            />
          </Grid>
        </Grid>
      </Box>

      <Box
        component={"section"}
        sx={{ display: { xs: "block", md: "none" }, mb: 2 }}
      >
        <Accordion>
          <AccordionSummary
            expandIcon={<ArrowDownwardIcon />}
            aria-controls="panel1-content"
            id="panel1-header"
          >
            <Typography
              variant="body2"
              sx={{ fontWeight: 600 }}
              color={"primary"}
            >
              {" "}
              View Details
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container>
              <Grid item>
                <PillBadge
                  number={eventCount}
                  text="Programs"
                  Icon={<EventIcon size={20} />}
                />
              </Grid>
              <Grid item>
                <PillBadge
                  number={adminCount}
                  text="Admins"
                  Icon={<AdminPanelSettingsIcon size={20} color="success" />}
                />
              </Grid>
              <Grid item>
                <PillBadge
                  number={coordinatorCount}
                  text="Coordinators"
                  Icon={<UserIcon size={20} sx={{ color: "red" }} />}
                />
              </Grid>
              <Grid item>
                <PillBadge
                  number={viewerCount}
                  text="Viewers"
                  Icon={<MdGroups size={20} />}
                />
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      </Box>

      <Box component={"section"} className={styles.TableSection}>
        <Typography variant="h5" sx={{ mb: 1.5 }}>
          Recent Programs
        </Typography>
        <DataTable
          title={"Dashboard"}
          columns={headCells}
          rows={events}
          pageSize={10}
          height={"60vh"}
        />
      </Box>
    </Layout>
  );
}
