import {
  Box,
  Typography,
  Grid,
  Skeleton,
  Modal,
  IconButton,
  Button,
} from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { defaultConfig } from "../../../config/default";
import NotificationManager from "../../../lib/NotificationManager";
import DataTable from "../../../components/DataTable/DataTable";
import { useAppContext } from "../../../context/AppContext";

export default function EventDetails() {
  const router = useRouter();
  const [event, setEvent] = useState([]);
  const { isLoading, setLoading } = useAppContext();
  const event_id = router.query.event;

  const headCells = [
    { field: "name", headerName: "Name", width: 320 },
    { field: "andrewID", headerName: "AndrewID", width: 270 },
    { field: "createdAt", headerName: "Created At", width: 270 },
  ];

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "viewer") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }

    if (event_id) setLoading(true);

    fetch(defaultConfig.mainApi + "/events/" + event_id + "/attends", {
      cache: "no-cache",
      mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
    })
      .then((res) => res.json())
      .then((res) => {
        setEvent(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch event from server",
        });
      });
  }, [event_id, router]);

  return (
    <Layout user_role="viewer" appBarTitle={event.name} title={event?.name}>
      {/* <Box component={"section"} mb={5}>
        <Grid container spacing={2}>
          <Grid item xs={4} md={4}>
            <Typography variant="subtitle2">Description:</Typography>
            <Typography variant="body1">
              {event.description ? event.description : <Skeleton />}
            </Typography>
          </Grid>
          <Grid item xs={4} md={4}>
            <Typography variant="subtitle2">No. of Attendees:</Typography>
            <Typography variant="body1">
              {event.attends ? event.attends.length : <Skeleton />}
            </Typography>
          </Grid>
          <Grid item xs={4} md={4}>
            <Typography variant="subtitle2">Start Date:</Typography>
            <Typography variant="body1">
              {event.set_date ? event.set_date : <Skeleton />}
            </Typography>
          </Grid>
          <Grid item xs={4} md={4}>
            <Typography variant="subtitle2">End Date:</Typography>
            <Typography variant="body1">
              {event.expiry_date ? event.expiry_date : <Skeleton />}
            </Typography>
          </Grid>
          <Grid item xs={4} md={4}>
            <Typography variant="subtitle2">Allow Duplicates:</Typography>
            <Typography variant="body1">
              {event ? event.duplicate ? "Yes" : "No" : <Skeleton />}
            </Typography>
          </Grid>
        </Grid>
      </Box> */}

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
          <Typography variant="subtitle2">Description:</Typography>
          <Typography variant="body1">
            {event?.description && event?.description}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
          <Typography variant="subtitle2">No. of Attendees:</Typography>
          <Typography variant="body1">
            {event?.attends && event?.attends?.length}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
          <Typography variant="subtitle2">Allow Duplicates:</Typography>
          <Typography variant="body1">
            {event?.duplicate ? "Yes" : "No"}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
          <Typography variant="subtitle2">Created Date:</Typography>
          <Typography variant="body1">
            {event?.createdAt && event?.createdAt}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
          <Typography variant="subtitle2">Start Date:</Typography>
          <Typography variant="body1">
            {event?.set_date && event?.set_date}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
          <Typography variant="subtitle2">End Date:</Typography>
          <Typography variant="body1">
            {event?.expiry_date && event?.expiry_date}
          </Typography>
        </Grid>
      </Grid>

      <Box>
        {event.attends ? (
          <DataTable
            title={"Event Attendees"}
            columns={headCells}
            rows={event.attends}
            pageSize={10}
            height={"60vh"}
          />
        ) : (
          <Skeleton
            animation="wave"
            variant="rectangular"
            width={"100%"}
            height={"40vh"}
          />
        )}
      </Box>
    </Layout>
  );
}
