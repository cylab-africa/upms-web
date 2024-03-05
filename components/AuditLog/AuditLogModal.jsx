import React, { useCallback } from "react";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Modal from "@mui/material/Modal";
import Typography from "@mui/material/Typography";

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
} from "@mui/material";
import { useRouter } from "next/router";
import NotificationManager from "../../lib/NotificationManager";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 800,
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  borderRadius: 3,
  outline: "none",
};

function AuditLogModal({ filters, setFilters, onSearch, open, setOpen }) {
  const handleClose = useCallback(
    (event, reason) => {
      if (reason === "backdropClick" || reason === "escapeKeyDown") {
        return;
      }

      if (!filters.eventName && !filters.username) {
        NotificationManager.notify({
          message: "Please enter Username or Event name",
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
        message: "Please enter Username or Event name",
        type: "error",
      });
      return;
    }

    onSearch(filters);
    setFilters({});
    setOpen(false);
  };

  const router = useRouter();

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
            <Grid item xs={6}>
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
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel id="eventName">Event Name</InputLabel>
                <Select
                  required
                  labelId="eventName"
                  sx={{ width: "100%" }}
                  name="eventName"
                  id="eventName"
                  label="Event Name"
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
            </Grid>
          </Grid>

          <Grid container spacing={6} mt={2}>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel id="event_activity123">Activity</InputLabel>
                <Select
                  labelId="event_activity123"
                  sx={{ width: "100%" }}
                  name="activity"
                  id="activity"
                  label="Activity"
                  value={filters?.activity}
                  onChange={handleInputChange}
                  required
                >
                  <MenuItem value={50}>Create an event</MenuItem>
                  <MenuItem value={60}>Deleted an event</MenuItem>
                  <MenuItem value={70}>Updated profile</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={6}>
              <Box justifyContent={"space-between"} display="flex" gap={2}>
                <TextField
                  InputLabelProps={{
                    shrink: true,
                    sx: { mb: 1, textAlign: "left" },
                  }}
                  label="Start Date"
                  name="fromDate"
                  value={filters?.fromDate}
                  type="date"
                  onChange={handleInputChange}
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
                  type="date"
                  value={filters?.toDate}
                  name="toDate"
                  onChange={handleInputChange}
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
