import { Close as CloseIcon } from "@mui/icons-material";
import {
  Box,
  Button,
  Divider,
  Drawer,
  Grid,
  IconButton,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Modal,
  Skeleton,
  Tooltip,
  Typography,
} from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { BsEye } from "react-icons/bs";
import { FaFingerprint } from "react-icons/fa";
import { IoMdAdd } from "react-icons/io";
import { SiAuthelia } from "react-icons/si";
import AddAttendeeForm from "../../../components/AddAttendeeForm/AddAttendeeForm";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Event.module.scss";

export default function ProgramDetails() {
  const router = useRouter();
  const [attendees, setAttendees] = useState([]);
  const [eventDetails, setEventDetails] = useState(null);
  const [mosip_secrets, setMosipSecrets] = useState([]);
  const [MIDDLEWARE_ROUTE] = useState("https://example.com/");
  const [openModal, setOpenModal] = useState(false);
  const [openManualModal, setOpenManualModal] = useState(false);
  const [activeUser, setActiveUser] = useState({});
  const { isLoading, setLoading } = useAppContext();
  const event_id = router.query.program;
  const callback = "https://example.com/programs/mosip/callback";

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [selectedRow, setSelectedRow] = useState();

  const handleDrawerClose = () => {
    setSelectedRow(null);
    setIsDrawerOpen(false);
  };

  const handleViewClick = (row) => {
    setSelectedRow(row);
    setIsDrawerOpen(true);
  };

  const headCells = [
    {
      field: "name",
      headerName: "Name",
      width: 300,
      headerAlign: "left",
      align: "left",
      valueGetter: (params) => params.row.user.name,
    },
    {
      field: "andrewID",
      headerName: "Andrew ID",
      width: 300,
      headerAlign: "center",
      align: "center",
      valueGetter: (params) => params.row.user.andrewID,
    },
    {
      field: "VID_end",
      headerName: "VID",
      width: 250,
      align: "center",
      headerAlign: "center",
      valueGetter: (params) => "********" + params.row.user.VID_end,
    },
    {
      field: "biometric_auth",
      width: 250,
      type: "actions",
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
                onClick={() => authenticateUser(params.row)}
              />
            </Tooltip>,
          ];
        }
      },
    },
    {
      field: "manual_auth",
      width: 250,
      type: "actions",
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
                onClick={() => manuallyAuthenticateUser(params.row)}
              />
            </Tooltip>,
          ];
        }
      },
    },
    {
      headerName: "Actions",
      field: "actions",
      type: "actions",
      headerAlign: "center",
      align: "center",
      width: 100,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<BsEye />}
          label="View More"
          onClick={() => handleViewClick(params.row)}
          key={params.id}
          showInMenu
        />,
      ],
    },
  ];

  const authenticateUser = (user) => {
    setActiveUser(user);
    handleModalOpen();
  };

  const manuallyAuthenticateUser = (user) => {
    setActiveUser(user);
    handleManualModalOpen();
  };

  const handleModalOpen = () => setOpenModal(true);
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
        if (Array.isArray(res) && res.length > 0) {
          setAttendees(res);
          setEventDetails(res[0].event); // Get event details from first attendee
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch event from server",
          type: "error",
        });
      });
  };

  const handleModalClose = (event, reason) => {
    if (reason !== "backdropClick") {
      setOpenModal(false);
    }
  };

  const handleButtonClick = (user) => {
    setLoading(true);
    fetch(
      defaultConfig.mainApi + "/programs/" + event_id + "/persons/" + user._id,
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
      .then(() => {
        NotificationManager.notify({
          message: "Authentication successful",
          type: "success",
        });
        handleManualModalClose();
        fetchEventData();
      })
      .catch((err) => {
        console.error(err);
        NotificationManager.notify({
          message: "Failed to authenticate user",
          type: "error",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "admin") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
      return;
    }

    if (event_id) {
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
      })
      .catch((err) => {
        console.error(err);
        NotificationManager.notify({
          message: "Failed to fetch important data from server",
          type: "error",
        });
      });
  }, [event_id, router]);

  return (
    <Layout
      user_role="admin"
      appBarTitle={
        (eventDetails?.name?.length > 20
          ? `${eventDetails.name.slice(0, 30) + "..."}`
          : eventDetails?.name) || "Program Details"
      }
      title={eventDetails?.name}
    >
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add Attendee"} startIcon={<IoMdAdd size={20} />}>
          <AddAttendeeForm title={"Attendee"} event_id={event_id} />
        </ModalButton>
      </Box>
      <Box
        component={"section"}
        p={3}
        mb={4}
        // borderTopRadius={2}
        backgroundColor="#fff"
      >
        <Grid container spacing={2}>
          {[
            { label: "Description", value: eventDetails?.description },
            { label: "No. of Attendees", value: attendees?.length || 0 },
            {
              label: "Allow Duplicates",
              value: eventDetails?.duplicate ? "Yes" : "No",
            },
            { label: "Status", value: eventDetails?.status },
            {
              label: "Start Date",
              value:
                eventDetails?.startDate &&
                new Date(eventDetails?.startDate).toDateString(),
            },
            {
              label: "End Date",
              value:
                eventDetails?.endDate &&
                new Date(eventDetails?.endDate).toDateString(),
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
        {!isLoading ? (
          <DataTable
            title={"Program Attendees"}
            columns={headCells}
            rows={attendees}
            pageSize={10}
            height={"70vh"}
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
      <pre>{JSON.stringify(selectedRow, null, 4)}</pre>

      <Drawer
        open={isDrawerOpen}
        onClose={handleDrawerClose}
        anchor="right"
        variant="temporary"
      >
        {selectedRow && (
          <Box sx={{ p: 3, width: 400 }}>
            <Box display="flex" gap={4} alignItems="center">
              <IconButton onClick={handleDrawerClose}>
                <CloseIcon />
              </IconButton>
              <Typography variant="h6">Details</Typography>
            </Box>
            <Divider />
            <List>
              <ListItem>
                <ListItemText
                  primary="Description"
                  secondary={selectedRow.description}
                />
              </ListItem>
              <ListItem>
                <ListItemText primary="Name" secondary={selectedRow.actor} />
              </ListItem>
              <ListItem>
                <ListItemText primary="Discount" secondary={selectedRow.type} />
              </ListItem>
              {/* <ListItem>
                <ListItemText
                  primary="Start Date"
                  secondary={selectedRow.createdAt}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="End Date"
                  secondary={selectedRow.updatedAt}
                />
              </ListItem> */}
            </List>
          </Box>
        )}
      </Drawer>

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
              src={`${MIDDLEWARE_ROUTE}${activeUser.user?.VID}/${mosip_secrets}?callback=${callback}&userId=${activeUser?._id}&eventId=${event_id}`}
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
        <Box className={styles.Modal}>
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
              <p>
                Would you like to authenticate {activeUser.user?.name} manually?
              </p>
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
