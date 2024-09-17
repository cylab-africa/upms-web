import { useEffect, useState } from "react";
import { Box, Grid, Typography } from "@mui/material";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import Layout from "../../components/Layout/Layout";
import styles from "./styles/Index.module.scss";
import UserIcon from "@mui/icons-material/SupervisorAccount";
import { useRouter } from "next/router";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { useAppContext } from "../../context/AppContext";
import { defaultConfig } from "../../config/default";
import NotificationManager from "../../lib/NotificationManager";
import DataTable from "../../components/DataTable/DataTable";

import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import { TbCalendarEvent } from "react-icons/tb";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PillBadge from "../../components/PillBadge";

import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { MdGroups } from "react-icons/md";

export default function Dashboard() {
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [eventCount, setEventCount] = useState("");
  const [adminCount, setAdminCount] = useState("");
  const [coordinatorCount, setCoordinatorCount] = useState("");
  const [viewerCount, setViewerCount] = useState("");
  const [eventAdminCount, setEventAdminCount] = useState("");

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

      // let recent = res.data.slice(length - 10, length);
      let recent = res.data.slice(0, 7);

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
      const eventAdmins = res.data.filter(
        (row) => row.role === "event_admin"
      );

      setAdminCount(admins.length);
      setCoordinatorCount(coordinators.length);
      setViewerCount(viewers.length);
      setEventAdminCount(eventAdmins.length);
      return true;
    } catch (err) {
      console.log(err);
      return false;
    }
  };

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "admin") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }
    setLoading(true);
    if (fetchEvents()) {
      setLoading(false);
    } else {
      setLoading(false);
      NotificationManager.notify({
        message: "Failed to fetch programs from server",
      });
    }
    if (fetchUsers()) {
      setLoading(false);
    } else {
      setLoading(false);
      NotificationManager.notify({
        message: "Failed to fetch users data from server",
      });
    }

    return function cleanup() {
      setLoading(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const headCells = [
    {
      field: "name",
      headerName: "Name",
      width: 350,
      headerAlign: "left",
      align: "left",
    },
    {
      field: "createdAt",
      headerName: "Date Created",
      width: 300,
      align: "center",
      headerAlign: "center",
    },
    {
      field: "set_date",
      headerName: "Start date",
      width: 300,
      align: "center",
      headerAlign: "center",
    },
    {
      field: "expiry_date",
      headerName: "End date",
      width: 300,
      headerAlign: "center",
      align: "center",
    },
    // { field: 'attendees', headerName: 'No. of Attendees', width: 200,  headerAlign: 'center', align: 'center', },
  ];

  return (
    <Layout user_role="admin" title={"Dashboard"} appBarTitle="Overview">
      <Box
        component="section"
        className={styles.CardContainer}
        sx={{ display: { xs: "none", md: "block" }, mb: 4 }}
      >
        <Grid container spacing={4}>
          <Grid item xs={6} sm={4} md={2.4} lg={1.8}>
            <DashboardCard
              className={styles.Card}
              number={eventCount}
              text="Programs"
              Icon={<TbCalendarEvent />}
              link="/admin/programs"
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4} lg={1.8}>
            <DashboardCard
              className={styles.Card}
              number={adminCount}
              text="Admins"
              Icon={<AdminPanelSettingsIcon />}
              link="/admin/admins"
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4} lg={1.8}>
            <DashboardCard
              className={styles.Card}
              number={eventAdminCount}
              text="Program Admins"
              Icon={<ManageAccountsIcon />}
              link="/admin/program_admins"
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4} lg={1.8}>
            <DashboardCard
              className={styles.Card}
              number={coordinatorCount}
              text="Coordinators"
              Icon={<UserIcon />}
              link="/admin/coordinators"
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4} lg={1.8}>
            <DashboardCard
              className={styles.Card}
              number={viewerCount}
              text="Viewers"
              Icon={<MdGroups />}
              link="/admin/viewers"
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
                  Icon={<TbCalendarEvent size={20} />}
                />
              </Grid>
              <Grid item>
                <PillBadge
                  number={adminCount}
                  text="Admins"
                  Icon={<AdminPanelSettingsIcon size={20} />}
                />
              </Grid>
              <Grid item>
                <PillBadge
                  number={coordinatorCount}
                  text="Coordinators"
                  Icon={<UserIcon size={20} />}
                />
              </Grid>
              <Grid item>
                <PillBadge
                  number={viewerCount}
                  text="Viewers"
                  Icon={<MdGroups size={20} />}
                />
              </Grid>
              <Grid item>
                <PillBadge
                  number={eventAdminCount}
                  text="Program Admins"
                  Icon={<ManageAccountsIcon size={20} />}
                />
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      </Box>

      <Box component={"section"} className={styles.TableSection}>
        <Typography variant="h5" sx={{ pt: 3, pb: 2 }}>
          Recent Programs
        </Typography>
        <DataTable
          title={"Dashboard"}
          columns={headCells}
          rows={events}
          height={"70vh"}
        />
      </Box>
    </Layout>
  );
}
