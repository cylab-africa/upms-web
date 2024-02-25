import React, { useState } from "react";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";

import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import { Divider, Grid, IconButton, TextField } from "@mui/material";
import { CloseOutlined } from "@mui/icons-material";
import { useRouter } from "next/router";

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
};

function AuditLogModal() {
  const [open, setOpen] = useState(true);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const [eventType, setEventType] = useState("");
  const [username, setUsername] = useState("");
  const [activity, setActivity] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const router = useRouter();

  return (
    <div>
      <Modal
        centered
        open={open}
        onClose={handleClose}
        aria-labelledby="audit-log"
        aria-describedby="audit log"
      >
        <Box sx={style}>
          <Box display="flex" justifyContent="space-between">
            <Typography variant="h5">Filter Audit Logs</Typography>
            <IconButton aria-label="close" onClick={handleClose}>
              <CloseOutlined />
            </IconButton>
          </Box>

          <Box pb={5}>
            <Divider />
          </Box>
          <Box component="form" noValidate autoComplete="on">
            <Grid container spacing={6}>
              <Grid item xs={6}>
                <TextField
                  InputLabelProps={{
                    shrink: true,
                    sx: { mb: 1, textAlign: "left" },
                  }}
                  sx={{ width: "100%" }}
                  label="Event Type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  required
                  placeholder="Enter event type"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  sx={{ width: "100%" }}
                  label="Action"
                  placeholder="Enter activity"
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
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
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  sx={{ width: "100%" }}
                />
              </Grid>
              <Grid item xs={6}>
                <Box justifyContent={"space-between"} display="flex" gap={2}>
                  {/* <TextField
                  InputLabelProps={{
                    shrink: true,
                    sx: { mb: 1, textAlign: "left" },
                  }}
                  label="From"
                  type="date"
                  placeholder="Start date"
                />  <TextField
                  InputLabelProps={{
                    shrink: true,
                    sx: { mb: 1, textAlign: "left" },
                  }}
                  label="To"
                  type="date"
                  placeholder="End date"
                /> */}
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="Start Date"
                      value={fromDate}
                      onChange={setFromDate}
                    />
                  </LocalizationProvider>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="End Date"
                      value={toDate}
                      onChange={setToDate}
                    />
                  </LocalizationProvider>
                </Box>
              </Grid>
            </Grid>
            <Box mt={5}>
              <Divider />
            </Box>
            <Box display="flex" justifyContent="space-between" mt={2}>
              <Button variant="outlined" onClick={handleClose}>
                Cancel
              </Button>
              <Button variant="contained" color="primary">
                Filter
              </Button>
            </Box>
          </Box>
        </Box>
      </Modal>
    </div>
  );
}

export default AuditLogModal;
