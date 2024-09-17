import {
  Box,
  Typography,
  Divider,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import Layout from "../../components/Layout/Layout";
import styles from "./styles/Index.module.scss";
import SimpleTable from "../../components/Table/SimpleTable";
import { useRouter } from "next/router";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { useEffect } from "react";
import { useAppContext } from "../../context/AppContext";
import { defaultConfig } from "../../config/default";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import EventIcon from "@mui/icons-material/Event";
import PendingRoundedIcon from "@mui/icons-material/PendingRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import DataTable from "../../components/DataTable/DataTable";
import PillBadge from "../../components/PillBadge";
import { TbCalendarEvent } from "react-icons/tb";

export default function Dashboard() {
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [eventCount, setEventCount] = useState("");
  const [eventApprovedCount, setEventApprovedCount] = useState("");
  const [eventRejectedCount, setEventRejectedCount] = useState("");
  const [eventPendingCount, setEventPendingCount] = useState("");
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

      const statusCounts = res.data.reduce((acc, obj) => {
        const status = obj.status;
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});

      if (!statusCounts.hasOwnProperty("APPROVED")) {
        statusCounts.APPROVED = 0;
      }

      if (!statusCounts.hasOwnProperty("REJECTED")) {
        statusCounts.REJECTED = 0;
      }

      if (!statusCounts.hasOwnProperty("PENDING")) {
        statusCounts.PENDING = 0;
      }

      setEventApprovedCount(statusCounts.APPROVED);
      setEventRejectedCount(statusCounts.REJECTED);
      setEventPendingCount(statusCounts.PENDING);

      let recent = res.data.slice(length - 10, length);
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

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "event_admin") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }

    if (fetchEvents()) {
      setLoading(false);
    } else {
      setLoading(false);
      NotificationManager.notify({
        message: "Failed to fetch programs from server",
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
      width: 300,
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
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    // { field: 'attendees', headerName: 'No. of Attendees', width: 200,  headerAlign: 'center', align: 'center', },
  ];

  return (
    <Layout
      user_role="event_admin"
      appBarTitle="Overview"
      title={"Event Admin"}
    >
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
              link={"/program_admin/programs"}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
            <DashboardCard
              className={styles.Card}
              number={eventApprovedCount}
              text="Approved"
              Icon={<CheckCircleRoundedIcon color="success" />}
              link={"/program_admin/programs"}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
            <DashboardCard
              className={styles.Card}
              number={eventRejectedCount}
              text="Rejected"
              Icon={<CancelRoundedIcon sx={{ color: "red" }} />}
              link={"/program_admin/programs"}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
            <DashboardCard
              className={styles.Card}
              number={eventPendingCount}
              text="Pending"
              Icon={<PendingRoundedIcon color="action" />}
              link={"/program_admin/programs"}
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
                  number={eventApprovedCount}
                  text="Approved"
                  Icon={<CheckCircleRoundedIcon size={20} color="success" />}
                />
              </Grid>
              <Grid item>
                <PillBadge
                  number={eventRejectedCount}
                  text="Rejected"
                  Icon={<CancelRoundedIcon size={20} sx={{ color: "red" }} />}
                />
              </Grid>
              <Grid item>
                <PillBadge
                  number={eventPendingCount}
                  text="Pending"
                  Icon={<PendingRoundedIcon size={20} />}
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
          title={"Event Admin"}
          columns={headCells}
          rows={events}
          pageSize={10}
          height={"60vh"}
        />
      </Box>
    </Layout>
  );
}
