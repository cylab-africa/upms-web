import React, { useCallback } from "react";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Modal from "@mui/material/Modal";
import Typography from "@mui/material/Typography";

import { CloseOutlined } from "@mui/icons-material";
import { Divider, Grid, IconButton, TextField } from "@mui/material";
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

      if (!filters.eventType && !filters.username) {
        NotificationManager.notify({
          message: "Please enter at least one search input",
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
    if (!filters.eventType) {
      NotificationManager.notify({
        message: "Please enter at least one search input",
        type: "error",
      });
      return;
    }

    onSearch(filters);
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
          <Box component="form" autoComplete="on">
            <Grid container spacing={6}>
              <Grid item xs={6}>
                <TextField
                  InputLabelProps={{
                    shrink: true,
                    sx: { mb: 1, textAlign: "left" },
                  }}
                  sx={{ width: "100%" }}
                  label="Event Type"
                  name="eventType"
                  value={filters?.eventType}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter event type"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  sx={{ width: "100%" }}
                  label="Activity"
                  placeholder="Enter activity"
                  name="activity"
                  value={filters?.activity}
                  onChange={handleInputChange}
                  InputLabelProps={{
                    shrink: true,
                    sx: { mb: 1, textAlign: "left" },
                  }}
                />
              </Grid>
            </Grid>

            <Grid container spacing={6} mt={2}>
              <Grid item xs={6}>
                <TextField
                  InputLabelProps={{
                    shrink: true,
                    sx: { mb: 1, textAlign: "left" },
                  }}
                  label="Username"
                  placeholder="Enter your username"
                  name="username"
                  value={filters?.username}
                  onChange={handleInputChange}
                  sx={{ width: "100%" }}
                />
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
                      sx: { mb: 1, textAlign: "left" },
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
              <Button
                variant="contained"
                color="primary"
                onClick={handleSubmit}
              >
                Filter logs
              </Button>
            </Box>
          </Box>
        </Box>
      </Modal>
    </div>
  );
}

export default AuditLogModal;
