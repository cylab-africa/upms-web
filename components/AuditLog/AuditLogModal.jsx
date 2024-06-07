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
  Paper,
  Box,
  Button,
  Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";

import NotificationManager from "../../lib/NotificationManager";
import AuthenticationManager from "../../lib/AuthenticationManager";

import { defaultConfig } from "../../config/default";
import { useAppContext } from "../../context/AppContext";

import { DemoContainer, DemoItem } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

function AuditLogModal({
  filters,
  setFilters,
  setSelectedUsername,
  selectedUsername,
  onSearch,
}) {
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
  const { openModal, setOpenModal } = useAppContext();


  const [uniqueUsernames, setUniqueUsernames] = useState([]);
  const [uniqueEventNames, setUniqueEventNames] = useState([]);

  const DateItem = styled(Paper)(({ theme }) => ({
    backgroundColor: "transparent",
    boxShadow: "none",
    ...theme.typography.body2,
    textAlign: "center",
    color: theme.palette.text.secondary,
  }));

  const currentDate = dayjs();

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
      NotificationManager.notify({
        message: "Failed to fetch usernames from server",
      });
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
      NotificationManager.notify({
        message: "Failed to fetch event names from server",
      });
    }
  };

  useEffect(() => {
    fetchUsernames();
  }, []);

  const handleInputChange = (eventOrDate, field) => {
    if (field === "toDate" || field === "fromDate") {
      setFilters((prevFilters) => ({
        ...prevFilters,
        [field]: eventOrDate,
      }));
    } else {
      const { name, value } = eventOrDate.target;
      if (name === "username") {
        setSelectedUsername(value);
        fetchEventNamesForUsername(value);
      } else {
        setFilters((prevFilters) => ({
          ...prevFilters,
          [name]: value,
        }));
      }
    }
  };

  const handleSubmit = () => {
    onSearch(filters);
    setFilters({});
    setSelectedUsername("");
    setOpenModal(false);
  };

  return (
    <div>
      <Box component={"form"} onSubmit={handleSubmit}>
        <Typography variant="h5">Filter Audit Logs</Typography>
        <Box pb={3} pt={1}>
          <Divider />
        </Box>
        <Grid container spacing={6}>
          <Grid item xs={6}>
            <Box mb={4}>
              <FormControl fullWidth>
                <InputLabel id="username">Username</InputLabel>
                <Select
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
          </Grid>
          <Grid item xs={6}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker", "DatePicker"]}>
                <Grid container pt={"unset"}>
                  <Grid item xs={12}>
                    <Box mb={4} mt={-1}>
                      <DateItem>
                        <DemoItem>
                          <DatePicker
                            slotProps={{ textField: { size: "medium" } }}
                            maxDate={currentDate}
                            label="Start Date"
                            name="fromDate"
                            value={filters?.fromDate}
                            onChange={(newValue) =>
                              handleInputChange(newValue, "fromDate")
                            }
                          />
                        </DemoItem>
                      </DateItem>
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Box mb={4}>
                      <DateItem>
                        <DemoItem>
                          <DatePicker
                            slotProps={{ textField: { size: "medium" } }}
                            maxDate={currentDate}
                            label="End Date"
                            value={filters?.toDate}
                            name="toDate"
                            onChange={(newValue) =>
                              handleInputChange(newValue, "toDate")
                            }
                          />
                        </DemoItem>
                      </DateItem>
                    </Box>
                  </Grid>
                </Grid>
              </DemoContainer>
            </LocalizationProvider>
          </Grid>
        </Grid>
        <Box mt={5}>
          <Divider />
        </Box>
        <Box display="flex" justifyContent="space-between" mt={2}>
          <Button variant="outlined" onClick={() => setOpenModal(false)}>
            Cancel
          </Button>
          <Button variant="contained" type="submit" color="primary">
            Search logs
          </Button>
        </Box>
      </Box>
    </div>
  );
}

export default AuditLogModal;
