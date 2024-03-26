import React, { useCallback } from "react";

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

function AuditLogModal({ filters, setFilters, onSearch, open, setOpen }) {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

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

  const handleClose = useCallback(
    (event, reason) => {
      if (reason === "backdropClick" || reason === "escapeKeyDown") {
        return;
      }

      if (!filters.eventName && !filters.username) {
        NotificationManager.notify({
          message: "Username or event name required!",
        });
        return;
      }

      setOpen(false);
    },
    [filters, setOpen]
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }));
  };

  const handleSubmit = () => {
    if (!filters.eventName) {
      NotificationManager.notify({
        message: "Username or event name required!",
        type: "error",
      });
      return;
    }

    onSearch(filters);
    setFilters({});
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
                    value={filters?.username}
                    onChange={handleInputChange}
                  >
                    <MenuItem value={50}>Lenah Chacha</MenuItem>
                    <MenuItem value={70}>Andrew M</MenuItem>
                    <MenuItem value={30}>Jules </MenuItem>
                    <MenuItem value={30}>Marie Angie </MenuItem>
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
                    <MenuItem value={"Social Welfare"}>Social Welfare</MenuItem>
                    <MenuItem value={"Cafeteria Beta Test"}>
                      Cafeteria Beta Test
                    </MenuItem>
                    <MenuItem value={"Upanzi Monthly Deep Dive"}>
                      Upanzi Monthly Deep Dive
                    </MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box mb={4}>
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
                    <MenuItem value={50}>Create an event</MenuItem>
                    <MenuItem value={60}>Deleted an event</MenuItem>
                    <MenuItem value={70}>Updated profile</MenuItem>
                  </Select>
                </FormControl>
              </Box>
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
