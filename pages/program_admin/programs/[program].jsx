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
  Tooltip,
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
import { SiAuthelia } from "react-icons/si";
import { FaFingerprint } from "react-icons/fa6";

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
  const event_id = router.query.program;
  const callback = "https://example.com/programs/mosip/callback";

  const headCells = [
    {
      field: "name",
      headerName: "Name",
      width: 320,
      align: "left",
      headerAlign: "left",
    },
    {
      field: "andrewID",
      headerName: "AndrewID",
      width: 150,
      align: "center",
      headerAlign: "center",
    },
    {
      field: "createdAt",
      headerName: "Date Created",
      width: 250,
      align: "center",
      headerAlign: "center",
    },
    // { field: "is_authenticated", headerName: "Authenticated", width: 150, headerAlign: "center",align: "center" },
    {
      field: "actions",
      type: "actions",
      width: 200,
      headerName: "Biometric Auth",
      headerAlign: "center",
      align: "center",
      getActions: (params) => {
        const isAuthenticated = params.row.is_authenticated;
        if (isAuthenticated) {
          return [
            <Tooltip title="Authentication with MOSIP" key={params.id}>
              <GridActionsCellItem
                icon={<FaFingerprint size={24} />}
                label="Authenticate"
                key={params.id}
                disabled
              />
            </Tooltip>,
          ];
        } else {
          return [
            <Tooltip title="Authentication with MOSIP" key={params.id}>
              <GridActionsCellItem
                icon={<FaFingerprint size={24} color="#555" />}
                label="Authenticate"
                key={params.id}
                onClick={authenticateUser(params)}
              />
            </Tooltip>,
          ];
        }
      },
    },
    {
      field: "manual_actions",
      type: "actions",
      width: 200,
      headerName: "Manual Auth",
      headerAlign: "center",
      align: "center",
      getActions: (params) => {
        const isAuthenticated = params.row.is_authenticated;

        if (isAuthenticated) {
          return [
            <Tooltip title="Manual Authentication" key={params.id}>
              <GridActionsCellItem
                icon={<SiAuthelia size={24} />}
                label="Manual Authentication"
                disabled
              />
            </Tooltip>,
          ];
        } else {
          return [
            <Tooltip title="Manual Authentication" key={params.id}>
              <GridActionsCellItem
                icon={<SiAuthelia size={24} color="#555" />}
                label="Manual Authentication"
                onClick={manuallyAuthenticateUser(params)}
              />
            </Tooltip>,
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
  const handleModalClose = (event, reason) => {
    if (reason !== "backdropClick") {
      setOpenModal(false);
      // fetchEventData();
    }
  };

  const handleManualModalOpen = () => setOpenManualModal(true);

  const handleManualModalClose = (event, reason) => {
    if (reason !== "backdropClick") {
      setOpenManualModal(false);
    }
  };

  const fetchEventData = () => {
    setLoading(true);
    fetch(defaultConfig.mainApi + "/programs/" + event_id + "/attends", {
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
      defaultConfig.mainApi + "/programs/" + event_id + "/persons/" + user.id,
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
    <Layout
      user_role="event_admin"
      appBarTitle={event?.name}
      title={event?.name}
    >
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add Attendee"} startIcon={<IoMdAdd size={20} />}>
          <AddAttendeeForm title={"Attendee"} event_id={event_id} />
        </ModalButton>
      </Box>

      <Box
        component={"section"}
        p={3}
        my={2}
        // borderTopRadius={2}
        backgroundColor="#fff"
      >
        {/* <Grid container spacing={2}>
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
        </Grid> */}

        <Grid container spacing={2}>
          {[
            { label: "Description", value: event?.description },
            { label: "No. of Attendees", value: attendees?.length || 0 },
            {
              label: "Allow Duplicates",
              value: event?.duplicate ? "Yes" : "No",
            },
            { label: "Status", value: event?.status },
            {
              label: "Start Date",
              value:
                event?.startDate && new Date(event?.startDate).toDateString(),
            },
            {
              label: "End Date",
              value: event?.endDate && new Date(event?.endDate).toDateString(),
            },
          ].map((info, index) => (
            <Grid
              key={info.label + index + "status"}
              item
              xs={12}
              sm={6}
              lg={4}
              sx={{ display: "flex", gap: 0.6 }}
            >
              <Typography variant="subtitle2">{info.label}:</Typography>
              <Typography variant="body1">{info.value}</Typography>
            </Grid>
          ))}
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
                backgroundColor: "primary.main",
                "&:hover": {
                  backgroundColor: "primary.main",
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
