import React, { useCallback, useState, useEffect } from "react";

import { CloseOutlined } from "@mui/icons-material";
import {
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Modal from "@mui/material/Modal";
import Typography from "@mui/material/Typography";
import NotificationManager from "../../lib/NotificationManager";
import AuthenticationManager from "../../lib/AuthenticationManager";

import { defaultConfig } from "../../config/default";

function AuditLogModal({
  filters,
  setFilters,
  setSelectedUsername,
  selectedUsername,
  onSearch,
  open,
  setOpen,
}) {
  const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: isSmallScreen ? "90%" : "60%",
    maxWidth: 800, // Maximum width
    bgcolor: "background.paper",
    boxShadow: 24,
    p: 6,
    borderRadius: 3,
    outline: "none",
  };

  const log_types = [
    "SIGNIN_USER",
    "UPDATE_USER",
    "CREATE_USER",
    "UPDATE_EVENT",
    "CREATE_EVENT",
    "ADD_EVENT_ATTENDANCE",
    "UPDATE_EVENT_ATTENDANCE",
    "UPDATE_PARTICIPANT",
    "CREATE_PARTICIPANT",
  ];

  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

  const [uniqueUsernames, setUniqueUsernames] = useState([]);
  const [uniqueEventNames, setUniqueEventNames] = useState([]);

  const fetchUsernames = async () => {
    try {
      const response = await fetch(`${defaultConfig.mainApi}/events/`, {
        cache: "no-cache",
        mode: process.env.NODE_ENV === "production" ? "no-cors" : "cors",
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "auth-token": AuthenticationManager.getUserToken(),
        },
      });
      const data = await response.json();

      // const usernameData = Array.from(
      //   new Set(
      //     data.data.map((item) => ({
      //       creator_name: item.creator_name,
      //       creator: item.creator,
      //     }))
      //   )
      // ).map((username) => username);

      const usernameDataSet = new Set(
        data.data.map((item) =>
          JSON.stringify({
            creator_name: item.creator_name,
            creator: item.creator,
          })
        )
      );
      const usernameData = Array.from(usernameDataSet).map((usernameStr) =>
        JSON.parse(usernameStr)
      );

      setUniqueUsernames(usernameData);
    } catch (err) {
      console.error(err);
      if (isMounted) {
        NotificationManager.notify({
          message: "Failed to fetch usernames from server",
        });
      }
    }
  };

  const fetchEventNamesForUsername = async (username) => {
    try {
      const response = await fetch(`${defaultConfig.mainApi}/events/`, {
        cache: "no-cache",
        mode: process.env.NODE_ENV === "production" ? "no-cors" : "cors",
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "auth-token": AuthenticationManager.getUserToken(),
        },
      });
      const data = await response.json();
      const eventNameData = data.data
        .filter((item) => item.creator === username)
        .map((item) => ({
          eventID: item._id,
          name: item.name,
        }));
      setUniqueEventNames(eventNameData);
    } catch (err) {
      console.error(err);
      if (isMounted) {
        NotificationManager.notify({
          message: "Failed to fetch event names from server",
        });
      }
    }
  };

  useEffect(() => {
    fetchUsernames();
  }, []);

  const handleClose = useCallback(
    (event, reason) => {
      if (reason === "backdropClick" || reason === "escapeKeyDown") {
        return;
      }

      if (!filters) {
        NotificationManager.notify({
          message: "At least select one filter",
        });
        return;
      }

      setOpen(false);
    },
    [filters, setOpen]
  );

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    if (name === "username") {
      setSelectedUsername(value);
      fetchEventNamesForUsername(value);
    } else {
      setFilters((prevFilters) => ({
        ...prevFilters,
        [name]: value,
      }));
    }
  };

  const handleSubmit = () => {
    if (!filters) {
      NotificationManager.notify({
        message: "At least select one filter",
        type: "error",
      });
      return;
    }

    onSearch(filters);
    setFilters({});
    setSelectedUsername("");
    setOpen(false);
  };

  return (
    <div>
      <Modal centered open={open} onClose={handleClose}>
        <Box sx={style}>
          <Box display="flex" justifyContent="space-between">
            <Typography variant="h5">Filter Audit Logs</Typography>
            <IconButton aria-label="close" onClick={() => setOpen(false)}>
              <CloseOutlined />
            </IconButton>
          </Box>

          <Box pb={5}>
            <Divider />
          </Box>
          <Grid container spacing={6}>
            <Grid item xs={7}>
              <Box mb={4}>
                <FormControl fullWidth>
                  <InputLabel id="username">Username</InputLabel>
                  <Select
                    required
                    labelId="username"
                    sx={{ width: "100%" }}
                    name="username"
                    id="username"
                    label="Username"
                    value={selectedUsername}
                    onChange={handleInputChange}
                  >
                    {uniqueUsernames.map((username) => (
                      <MenuItem
                        style={{ fontSize: 14 }}
                        key={username.creator}
                        value={username.creator}
                      >
                        {username.creator_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box mb={4}>
                <FormControl fullWidth>
                  <InputLabel id="eventName">Event name</InputLabel>
                  <Select
                    required
                    labelId="eventName"
                    sx={{ width: "100%" }}
                    name="eventName"
                    id="eventName"
                    label="Event name"
                    value={filters?.eventName}
                    onChange={handleInputChange}
                  >
                    {uniqueEventNames.map((eventName) => (
                      <MenuItem
                        style={{ fontSize: 14 }}
                        key={eventName.eventID}
                        value={eventName.eventID}
                      >
                        {eventName.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              {/* <Box mb={4}>
                <FormControl fullWidth>
                  <InputLabel id="event_activity123">Log type</InputLabel>
                  <Select
                    labelId="event_activity123"
                    sx={{ width: "100%" }}
                    name="activity"
                    id="activity"
                    label="Log type"
                    value={filters?.activity}
                    onChange={handleInputChange}
                    required
                  >
                    {log_types.map((log_type, index) => (
                      <MenuItem
                        style={{ fontSize: 14 }}
                        key={index}
                        value={log_type}
                      >
                        {log_type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box> */}
            </Grid>
            <Grid item xs={5}>
              <Box
                justifyContent={"space-between"}
                flexDirection={" column"}
                display="flex"
                gap={4}
              >
                <TextField
                  InputLabelProps={{
                    shrink: true,
                    sx: { mb: 1, textAlign: "left" },
                  }}
                  label="Start Date"
                  name="fromDate"
                  value={filters?.fromDate}
                  type="datetime-local"
                  onChange={handleInputChange}
                  InputProps={{
                    inputProps: {
                      style: { color: "#777" },
                      max: filters?.toDate, // Optional: to prevent selecting a start date later than the end date
                    },
                  }}
                />
                <TextField
                  InputLabelProps={{
                    shrink: true,
                    sx: {
                      mb: 1,
                      textAlign: "left",
                    },
                  }}
                  label="End date"
                  type="datetime-local"
                  value={filters?.toDate}
                  name="toDate"
                  onChange={handleInputChange}
                  InputProps={{
                    style: { color: "#777" },
                    inputProps: {
                      min: filters?.fromDate, // Optional: to prevent selecting an end date earlier than the start date
                    },
                  }}
                />
              </Box>
            </Grid>
          </Grid>
          <Box mt={5}>
            <Divider />
          </Box>
          <Box display="flex" justifyContent="space-between" mt={2}>
            <Button variant="outlined" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="contained" color="primary" onClick={handleSubmit}>
              Filter logs
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
}

export default AuditLogModal;
