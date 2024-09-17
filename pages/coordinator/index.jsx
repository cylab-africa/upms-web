import { Box, Typography, Divider, Grid } from "@mui/material";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import Layout from "../../components/Layout/Layout";
import EventIcon from "@mui/icons-material/Event";
import styles from "./styles/Index.module.scss";
import { useRouter } from "next/router";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { useEffect } from "react";
import { useAppContext } from "../../context/AppContext";
import { defaultConfig } from "../../config/default";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import DataTable from "../../components/DataTable/DataTable";

export default function Dashboard() {
  const router = useRouter();
  const [programs, setPrograms] = useState([]);
  const [eventCount, setEventCount] = useState("");
  const { setLoading } = useAppContext();

  const fetchPrograms = async () => {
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
      let recent = res.data.slice(length - 10, length);
      recent = recent.map((item) => ({
        ...item,
        attendees: item.attendees_number,
      }));
      setPrograms(recent);
      return true;
    } catch (err) {
      console.log(err);
      return false;
    }
  };

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "coordinator") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }

    if (fetchPrograms()) {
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
      user_role="coordinator"
      title={"Coordinator"}
      appBarTitle="Overview"
    >
      <Box component="section" className={styles.CardContainer}>
        <Grid container>
          <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
            <DashboardCard
              className={styles.Card}
              number={eventCount}
              text="Programs"
              Icon={<EventIcon />}
              link={"/coordinator/programs"}
            />
          </Grid>
        </Grid>
      </Box>

      <Box component={"section"} className={styles.TableSection}>
        <Typography variant="h5" sx={{ mb: 1.5 }}>
          Recent Programs
        </Typography>
        <DataTable
          title={"Coordinators"}
          columns={headCells}
          rows={programs}
          pageSize={10}
          height={"60vh"}
        />
      </Box>
    </Layout>
  );
}
