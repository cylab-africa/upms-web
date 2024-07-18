import React, { useState } from "react";
import Papa from "papaparse";
import {
  Box,
  Typography,
  LinearProgress,
  Divider,
  Input,
  FormControl,
  TextField,
} from "@mui/material";
import NotificationManager from "../../lib/NotificationManager";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { useAppContext } from "../../context/AppContext";
import { defaultConfig } from "../../config/default";
import Button from "../Button/Button";

const CSVUploadComponent = () => {
  const [csvFile, setCsvFile] = useState(null);
  const { isLoading, setLoading } = useAppContext();

  const handleFileChange = (e) => {
    setCsvFile(e.target.files[0]);
  };

  const handleFileUpload = () => {
    if (!csvFile) {
      NotificationManager.notify({
        message: "Please upload a CSV file.",
        type: "error",
      });
      return;
    }
    console.log("csvFile: ", csvFile);

    setLoading(true);
    Papa.parse(csvFile, {
      header: true,
      skipEmptyLines: true,
      complete: function (results) {
        const participants = results.data.map(row => ({
          name: row.Name,
          andrewID: row.AndrewID,
          VID: row.VID,
        }));
        console.log("Parsed Participants: ", participants[0]);
        addParticipants(participants);
      },
    });
  };

  const addParticipants = (participants) => {
    fetch(defaultConfig.mainApi + "/links/", {
      method: "POST",
      mode: "cors",
      cache: "no-cache",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
      body: JSON.stringify({ participants }),
    })
      .then((res) => res.json())
      .then((res) => {
        setLoading(false);
        console.log("Server Response: ", res);

        if (res.success) {
          NotificationManager.notify({
            message: "Participants added successfully.",
            type: "success",
          });
        } else {
          NotificationManager.notify({
            message: "Failed to add participants.",
            type: "error",
          });
        }
      })
      .catch((err) => {
        setLoading(false);
        console.error(err);
        NotificationManager.notify({
          message: "Internal Server Error",
          type: "error",
        });
      });
  };

  return (
    <Box component="form" onSubmit={handleFileUpload}>
      <Typography variant="h5">Add Participants from CSV</Typography>
      <Box py={2}>
        <Divider />
      </Box>
      <FormControl sx={{ p:2 }} fullWidth >
        <TextField
          disabled={isLoading}
          type="file"
          accept=".csv"
          size="medium"
          onChange={handleFileChange}
          fullWidth
        />
      </FormControl>
      <Button disabled={isLoading} onClick={handleFileUpload}>
        Upload file
      </Button>
      {isLoading && <LinearProgress sx={{ width: "161.5px", height: "5px" }} />}
    </Box>
  );
};

export default CSVUploadComponent;
