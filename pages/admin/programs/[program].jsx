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
import { FiUpload } from "react-icons/fi";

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

  const [uploadFile, setUploadFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setUploadFile(file);
    }
    else {
      NotificationManager.notify({
        message: "Please upload a valid CSV file.",
        type: "error",
      });
    }
  };


  const handleFileUpload = async () => {
    if (!uploadFile) {
      NotificationManager.notify({
        message: "Please select a file to upload.",
        type: "warning",
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("file", uploadFile);

    try {
      const response = await fetch("/api/subsidy/update", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        NotificationManager.notify({
          message: "File uploaded successfully!",
          type: "success",
        });
        setUploadFile(null);
        setUploadProgress(0);
      } else {
        const error = await response.text();
        NotificationManager.notify({
          message: `Upload failed: ${error}`,
          type: "error",
        });
      }
    } catch (error) {
      console.error("Upload error:", error);
      NotificationManager.notify({
        message: "Failed to upload file. Please try again.",
        type: "error",
      });
    } finally {
      setIsUploading(false);
    }
  };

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
        } else {
          setEventDetails(res.event);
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

  const [editedSubsidies, setEditedSubsidies] = useState({});

  const handleEditSubsidy = (subsidyId, field, value) => {
    setEditedSubsidies((prev) => ({
      ...prev,
      [subsidyId]: { ...prev[subsidyId], [field]: value },
    }));
  };

  const saveSubsidyChanges = () => {
    setLoading(true);
    fetch("/api/subsidy/update", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(editedSubsidies),
    })
      .then((res) => res.json())
      .then((data) => {
        NotificationManager.notify({
          message: "Changes saved successfully!",
          type: "success",
        });
        fetchEventData(); // Refresh data
      })
      .catch((err) => {
        NotificationManager.notify({
          message: "Failed to save changes",
          type: "error",
        });
      })
      .finally(() => {
        setLoading(false);
        handleDrawerClose();
      });
  };

  return (
    <Layout
      user_role="admin"
      appBarTitle={
        (eventDetails?.name?.length > 20
          ? `${eventDetails.name.slice(0, 30) + "..."}`
          : eventDetails?.name) || "Program Details"
      }
      title={eventDetails?.name || "Program Details"}
    >
      <Box component="section" className={styles.TopSection} gap={2}>
        <Button variant="outlined" startIcon={<FiUpload />} component="label" mr>
          Upload Beneficiaries
          <input
            type="file"
            hidden
            accept=".csv,.xlsx"
            onChange={handleFileChange}
          />
        </Button>

        {/* Display file name and upload button */}
        {uploadFile && (
          <Box mt={2}>
            <Typography variant="body2" sx={{ fontWeight: "bold" }}>
              File: {uploadFile.name}
            </Typography>
            <Button
              variant="contained"
              size="small"
              sx={{ mt: 1 }}
              onClick={handleFileUpload}
              disabled={isUploading}
            >
              {isUploading ? "Uploading..." : "Upload"}
            </Button>
          </Box>
        )}
        <ModalButton text={"Add Attendee"} startIcon={<IoMdAdd size={20} />}>
          <AddAttendeeForm title={"Attendee"} event_id={event_id} />
        </ModalButton>
      </Box>
      <Box
        component={"section"}
        p={3}
        mb={2}
        borderRadius={1}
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
      {/* <pre>{JSON.stringify(selectedRow, null, 4)}</pre> */}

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

      <Drawer
        open={isDrawerOpen}
        onClose={handleDrawerClose}
        anchor="right"
        variant="temporary"
      >
        {selectedRow && (
          <Box sx={{ p: 3, width: 400 }}>
            {/* Close Button and Header */}
            <Box display="flex" alignItems="center" gap={2} mb={2}>
              <IconButton onClick={handleDrawerClose}>
                <CloseIcon />
              </IconButton>
              <Typography variant="h6">Attendee Details</Typography>
            </Box>
            <Divider />

            {/* User Information Section */}
            <Box my={2}>
              <Typography variant="subtitle1">User Information</Typography>
              <List>
                <ListItem>
                  <ListItemText
                    primary="Full Name"
                    secondary={selectedRow.user.name}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Andrew ID"
                    secondary={selectedRow.user.andrewID}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="VID"
                    secondary={selectedRow.user.VID}
                  />
                </ListItem>
              </List>
            </Box>
            <Divider />

            {/* Event Information Section */}
            <Box my={2}>
              <Typography variant="subtitle1">Event Information</Typography>
              <List>
                <ListItem>
                  <ListItemText
                    primary="Program Name"
                    secondary={selectedRow.event.name}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Description"
                    secondary={selectedRow.event.description}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Start Date"
                    secondary={new Date(
                      selectedRow.event.startDate
                    ).toDateString()}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="End Date"
                    secondary={new Date(
                      selectedRow.event.endDate
                    ).toDateString()}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Status"
                    secondary={selectedRow.event.status}
                  />
                </ListItem>
              </List>
            </Box>
            <Divider />

            {/* Subsidy Information Section */}
            <Box my={2}>
              <Typography variant="subtitle1">Subsidy Information</Typography>
              {selectedRow.subsidies.map((subsidy) => (
                <Box
                  key={subsidy._id}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                    border: "1px solid #ddd",
                    borderRadius: 2,
                    p: 2,
                    mb: 2,
                  }}
                >
                  <Typography variant="subtitle2">
                    Item: {subsidy.item.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    Code: {subsidy.item.code}
                  </Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2">Percentage:</Typography>
                    <input
                      type="number"
                      defaultValue={subsidy.percentage}
                      onChange={(e) =>
                        handleEditSubsidy(
                          subsidy._id,
                          "percentage",
                          e.target.value
                        )
                      }
                      style={{
                        width: "60px",
                        padding: "4px",
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                      }}
                    />
                    %
                  </Box>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2">Name:</Typography>
                    <input
                      type="text"
                      defaultValue={subsidy.item.name}
                      onChange={(e) =>
                        handleEditSubsidy(
                          subsidy._id,
                          "itemName",
                          e.target.value
                        )
                      }
                      style={{
                        flex: 1,
                        padding: "4px",
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
            <Divider />

            {/* Save Button */}
            <Box display="flex" justifyContent="flex-end" mt={2}>
              <Button
                variant="contained"
                color="primary"
                onClick={saveSubsidyChanges}
                disabled={isLoading}
              >
                Save Changes
              </Button>
            </Box>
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
