import React, { useCallback, useState, useEffect } from "react";
import {
    Divider,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    Box,
    Button,
    Typography,
    Paper,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useAppContext } from "../../context/AppContext";
import { DemoContainer, DemoItem } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { useGetProgramsQuery } from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";

function AuditLogModal({
    filters,
    setFilters,
    setSelectedUsername,
    selectedUsername,
    onSearch,
}) {
    const { setOpenModal } = useAppContext();
    const [uniqueUsernames, setUniqueUsernames] = useState([]);
    const [uniqueProgramNames, setUniqueProgramNames] = useState([]);

    // Use RTK Query hook for programs
    const { data: programsData, error: programsError } = useGetProgramsQuery();

    const DateItem = styled(Paper)(({ theme }) => ({
        backgroundColor: "transparent",
        boxShadow: "none",
        ...theme.typography.body2,
        textAlign: "center",
        color: theme.palette.text.secondary,
    }));

    const currentDate = dayjs();

    // Process programs data when it arrives
    useEffect(() => {
        if (programsData) {
            // Process usernames
            const usernameDataSet = new Set(
                Object.values(programsData.entities).map((item) =>
                    JSON.stringify({
                        creator_name: item.creatorName,
                        creator: item.creator,
                    })
                )
            );
            const usernameData = Array.from(usernameDataSet).map(
                (usernameStr) => JSON.parse(usernameStr)
            );
            setUniqueUsernames(usernameData);
        }

        if (programsError) {
            NotificationManager.notify({
                message: "Failed to fetch programs data",
                type: "error",
            });
        }
    }, [programsData, programsError]);

    const fetchProgramNamesForUsername = useCallback(
        (username) => {
            if (programsData) {
                const programNameData = Object.values(programsData.entities)
                    .filter((item) => item.creator === username)
                    .map((item) => ({
                        eventID: item._id,
                        name: item.name,
                    }));
                setUniqueProgramNames(programNameData);
            }
        },
        [programsData]
    );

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
                fetchProgramNamesForUsername(value);
            } else {
                setFilters((prevFilters) => ({
                    ...prevFilters,
                    [name]: value,
                }));
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSearch(filters);
        setFilters({});
        setSelectedUsername("");
        setOpenModal(false);
    };

    return (
        <Box component="form" onSubmit={handleSubmit}>
            <Typography variant="h5">Filter Logs</Typography>
            <Box pb={3} pt={1}>
                <Divider />
            </Box>
            <Grid container spacing={6}>
                <Grid item xs={6}>
                    <Box mb={4}>
                        <FormControl fullWidth required>
                            <InputLabel id="username">Username</InputLabel>
                            <Select
                                labelId="username"
                                name="username"
                                id="username"
                                label="Username"
                                value={selectedUsername}
                                onChange={handleInputChange}
                            >
                                {uniqueUsernames.map((username) => (
                                    <MenuItem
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
                            <InputLabel id="programName">
                                Program name
                            </InputLabel>
                            <Select
                                labelId="programName"
                                name="programName"
                                id="programName"
                                label="Program name"
                                value={filters?.programName}
                                onChange={handleInputChange}
                            >
                                {uniqueProgramNames.map((programName) => (
                                    <MenuItem
                                        key={programName.eventID}
                                        value={programName.eventID}
                                    >
                                        {programName.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                </Grid>
                <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DemoContainer
                            components={["DatePicker", "DatePicker"]}
                        >
                            <Grid container pt="unset">
                                <Grid item xs={12}>
                                    <Box mb={4} mt={-1}>
                                        <DateItem>
                                            <DemoItem>
                                                <DatePicker
                                                    slotProps={{
                                                        textField: {
                                                            size: "medium",
                                                        },
                                                    }}
                                                    maxDate={currentDate}
                                                    label="Start Date"
                                                    name="fromDate"
                                                    value={filters?.fromDate}
                                                    onChange={(newValue) =>
                                                        handleInputChange(
                                                            newValue,
                                                            "fromDate"
                                                        )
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
                                                    slotProps={{
                                                        textField: {
                                                            size: "medium",
                                                        },
                                                    }}
                                                    maxDate={currentDate}
                                                    label="End Date"
                                                    value={filters?.toDate}
                                                    name="toDate"
                                                    onChange={(newValue) =>
                                                        handleInputChange(
                                                            newValue,
                                                            "toDate"
                                                        )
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
            <Box display="flex" justifyContent="flex-end" mt={2}>
                {/* <Button variant="outlined" onClick={() => setOpenModal(false)}>
                    Cancel
                </Button> */}
                <Button variant="contained" type="submit" color="primary">
                    Search logs
                </Button>
            </Box>
        </Box>
    );
}

export default AuditLogModal;
