import React, { useState, useEffect } from "react";
import NotificationManager from "../lib/NotificationManager";
import { defaultConfig } from "../config/default";

import AuthenticationManager from "../lib/AuthenticationManager";

// import MUIModal from "./components/Modal/Modal";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import { Divider, IconButton, TextField } from "@mui/material";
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
};

function AuditLog() {
  const [open, setOpen] = useState(true);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const router = useRouter();

  return (
    <div>
      {/* <Button onClick={handleOpen}>Open modal</Button> */}

      <Modal
        centered
        open={open}
        onClose={handleClose}
        aria-labelledby="audit-log"
        aria-describedby="audit log"
      >
        <Box sx={style}>
          {/* Modal Title */}
          <Box display="flex" justifyContent="space-between">
            <Typography variant="h5">Audit Log</Typography>

            {/* Close Icon Button */}
            <IconButton aria-label="close" onClick={handleClose}>
              <CloseOutlined />
            </IconButton>
          </Box>
          {/* <Divider /> */}

          {/* First Row: Event Type and Action */}
          <Box display="flex" justifyContent="space-between">
            <TextField label="Event Type" required sx={{ width: "48%" }} />
            <TextField label="Action" sx={{ width: "48%" }} />
          </Box>

          {/* Second Row: Username and Dates */}
          <Box display="flex" justifyContent="space-between" mt={2}>
            <TextField label="Username" sx={{ width: "48%" }} />
            <Box justifyContent={"space-between"} display="flex">
              <TextField label="Start Date" type="date" sx={{ width: "48%" }} />
              <TextField label="End Date" type="date" sx={{ width: "48%" }} />
            </Box>
          </Box>
          {/* <Divider /> */}

          {/* Modal Footer */}
          <Box display="flex" justifyContent="space-between" mt={3}>
            <Button variant="outlined" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="contained" color="primary">
              Filter
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
}

export default AuditLog;
