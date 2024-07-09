import {
  Box,
  Typography,
  Grid,
  Skeleton,
  Modal,
  IconButton,
  Button,
  Divider,
  LinearProgress,
} from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import Layout from "../../../components/Layout/Layout";
import styles from "./Event.module.scss";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { defaultConfig } from "../../../config/default";
import NotificationManager from "../../../lib/NotificationManager";
import DataTable from "../../../components/DataTable/DataTable";
import {
  Close as CloseIcon,
  ManageAccounts as ManageAccountsIcon,
} from "@mui/icons-material";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import { useAppContext } from "../../../context/AppContext";
import ModalButton from "../../../components/ModalButton/ModalButton";
import AddAttendeeForm from "../../../components/AddAttendeeForm/AddAttendeeForm";
import { IoMdAdd } from "react-icons/io";

export default function EventDetails() {
  const router = useRouter();
  const [event, setEvent] = useState([]);
  const [mosip_secrets, setMosipSecrets] = useState([]);
  const [MIDDLEWARE_ROUTE, setMIDDLEWARE_ROUTE] = useState(
    "https://example.com/"
  );
  const [openModal, setOpenModal] = useState(false);
  const [openManualModal, setOpenManualModal] = useState(false);
  const [activeUser, setActiveUser] = useState({});
  const { isLoading, setLoading } = useAppContext();
  const event_id = router.query.event;
  const callback = "https://example.com/events/mosip/callback";

  const headCells = [
    { field: "name", headerName: "Name", width: 320 },
    { field: "andrewID", headerName: "AndrewID", width: 150 },
    { field: "createdAt", headerName: "Created At", width: 200 },
    { field: "is_authenticated", headerName: "Authenticated", width: 150 },
    {
      field: "actions",
      type: "actions",
      width: 100,
      getActions: (params) => {
        const isAuthenticated = params.row.is_authenticated;

        if (isAuthenticated) {
          return [
            <GridActionsCellItem
              icon={<FingerprintIcon />}
              label="Authenticate"
              key={params.id}
              disabled
            />,
          ];
        } else {
          return [
            <GridActionsCellItem
              icon={<FingerprintIcon />}
              label="Authenticate"
              key={params.id}
              onClick={authenticateUser(params)}
            />,
          ];
        }
      },
    },
    {
      field: "manual_actions",
      type: "actions",
      width: 100,
      getActions: (params) => {
        const isAuthenticated = params.row.is_authenticated;

        if (isAuthenticated) {
          return [
            <GridActionsCellItem
              icon={<ManageAccountsIcon />}
              label="Manual Authentication"
              key={params.id}
              disabled
            />,
          ];
        } else {
          return [
            <GridActionsCellItem
              icon={<ManageAccountsIcon />}
              label="Manual Authentication"
              key={params.id}
              onClick={manuallyAuthenticateUser(params)}
            />,
          ];
        }
      },
    },
  ];

  const authenticateUser = (params) => {
    return () => {
      setActiveUser(params.row);
      handleModalOpen();
    };
  };

  const manuallyAuthenticateUser = (params) => {
    return () => {
      setActiveUser(params.row);
      handleManualModalOpen();
    };
  };

  const handleModalOpen = () => setOpenModal(true);
  const handleModalClose = () => {
    // fetchEventData();
    setOpenModal(false);
  };

  const handleManualModalOpen = () => setOpenManualModal(true);
  const handleManualModalClose = () => setOpenManualModal(false);

  const fetchEventData = () => {
    setLoading(true);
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
  };

  const handleButtonClick = (user) => {
    fetch(
      defaultConfig.mainApi + "/events/" + event_id + "/persons/" + user.id,
      {
        cache: "no-cache",
        mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "auth-token": AuthenticationManager.getUserToken(),
        },
        body: JSON.stringify({
          is_authenticated: true,
          auth_type: "MANUAL",
        }),
      }
    )
      .then((res) => res.json())
      .then((res) => {
        NotificationManager.notify({
          message: "Authentication successful",
          type: "success",
        });
        setLoading(false);
        handleManualModalClose();

        fetchEventData();
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch event from server",
        });
      });
  };

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "event_admin") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }

    setOpenModal(false);
    setOpenManualModal(false);

    if (event_id && !event.length) {
      setLoading(true);
      fetchEventData();
    }

    fetch(defaultConfig.mainApi + "/mosip/secrets", {
      mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
    })
      .then((res) => res.json())
      .then((res) => {
        setMosipSecrets(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch important data from server",
        });
      });

    return function cleanup() {
      setLoading(true);
    };
  }, [event_id, router]);

  return (
    <Layout user_role="event_admin" appBarTitle={event.name}>
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add Attendee"} startIcon={<IoMdAdd size={20} />}>
          <AddAttendeeForm title={"Attendee"} event_id={event_id} />
        </ModalButton>
      </Box>
      <Box component={"section"} mb={2}>
        <Grid container spacing={2}>
          <Grid item xs={4} md={4}>
            <Typography variant="subtitle2">Name:</Typography>
            <Typography variant="body1">
              {event.name ? event.name : <Skeleton />}
            </Typography>
          </Grid>
          <Grid item xs={4} md={4}>
            <Typography variant="subtitle2">No. of Attendees:</Typography>
            <Typography variant="body1">
              {event.attendees_number ? event.attends.length : <Skeleton />}
            </Typography>
          </Grid>
          <Grid item xs={4} md={4}>
            <Typography variant="subtitle2">Description:</Typography>
            <Typography variant="body1">
              {event.description ? event.description : <Skeleton />}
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
      </Box>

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

      <Modal
        open={openModal}
        onClose={handleModalClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
        sx={{ minWidth: "300px" }}
      >
        <Box className={styles.Modal}>
          <Box className={styles.CloseButton}>
            <IconButton onClick={handleModalClose}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Box className={styles.ContentWrapper}>
            <iframe
              width="580px"
              height="480px"
              src={`${MIDDLEWARE_ROUTE}${activeUser.VID}/${mosip_secrets}?callback=${callback}&userId=${activeUser?._id}&eventId=${event_id}`}
              title="MOSIP middleware"
            ></iframe>
          </Box>
        </Box>
      </Modal>

      <Modal
        open={openManualModal}
        onClose={handleManualModalClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Box
          className={styles.Modal}
          sx={{
            width: "500px",
            height: "300px",
            padding: "20px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Box className={styles.CloseButton}>
            <IconButton onClick={handleManualModalClose}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Box
            className={styles.ContentWrapper}
            sx={{
              margin: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
            }}
          >
            <Typography variant="h6" gutterBottom>
              <p>Would you like to authenticate {activeUser.name} manually?</p>
              <Divider style={{ margin: "16px 0" }} />
            </Typography>

            <Button
              variant="contained"
              disabled={isLoading}
              onClick={() => handleButtonClick(activeUser)}
              sx={{
                backgroundColor: "#009647",
                "&:hover": {
                  backgroundColor: "#009647",
                  boxShadow: "none",
                },
              }}
            >
              AUTHENTICATE
            </Button>
            {isLoading && (
              <LinearProgress sx={{ width: "178px", height: "5px" }} />
            )}
          </Box>
        </Box>
      </Modal>
    </Layout>
  );
}
