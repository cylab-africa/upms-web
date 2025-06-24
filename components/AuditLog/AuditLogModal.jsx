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
    Alert,
    Chip,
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

const DateItem = styled(Paper)(({ theme }) => ({
    backgroundColor: "transparent",
    boxShadow: "none",
    ...theme.typography.body2,
    textAlign: "center",
    color: theme.palette.text.secondary,
}));

function AuditLogModal({ onSearch }) {
    const { setOpenModal } = useAppContext();
    const [uniqueUsernames, setUniqueUsernames] = useState([]);
    const [uniqueProgramNames, setUniqueProgramNames] = useState([]);
    const [selectedUsername, setSelectedUsername] = useState("");
    const [filters, setFilters] = useState({
        programName: "",
        username: "",
        fromDate: null,
        toDate: null,
    });
    const [dateError, setDateError] = useState("");

    // Use RTK Query hook for programs
    const { data: programsData, error: programsError, isLoading: isProgramsLoading } = useGetProgramsQuery();

    const currentDate = dayjs();

    // Process programs data when it arrives
    useEffect(() => {
        if (programsData) {
            // Process usernames with better deduplication
            const usernameMap = new Map();
            Object.values(programsData.entities).forEach((item) => {
                if (item.creator && item.creatorName) {
                    usernameMap.set(item.creator, {
                        creator: item.creator,
                        creator_name: item.creatorName,
                    });
                }
            });
            setUniqueUsernames(Array.from(usernameMap.values()));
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

    const validateDateRange = (fromDate, toDate) => {
        if (fromDate && toDate) {
            if (toDate.isBefore(fromDate)) {
                return "End date cannot be before start date";
            }
            const daysDiff = toDate.diff(fromDate, "day");
            if (daysDiff > 365) {
                return "Date range cannot exceed 365 days";
            }
        }
        return "";
    };

    const handleInputChange = (eventOrDate, field) => {
        if (field === "toDate" || field === "fromDate") {
            const newFilters = {
                ...filters,
                [field]: eventOrDate,
            };

            // Validate date range
            const error = validateDateRange(
                field === "fromDate" ? eventOrDate : filters.fromDate,
                field === "toDate" ? eventOrDate : filters.toDate
            );
            setDateError(error);

            setFilters(newFilters);
        } else {
            const { name, value } = eventOrDate.target;
            if (name === "username") {
                setSelectedUsername(value);
                setFilters((prev) => ({ ...prev, username: value }));
                fetchProgramNamesForUsername(value);
                // Clear program selection when username changes
                setFilters((prev) => ({ ...prev, programName: "" }));
            } else {
                setFilters((prevFilters) => ({
                    ...prevFilters,
                    [name]: value,
                }));
            }
        }
    };

    const handleClearFilters = () => {
        setFilters({
            programName: "",
            username: "",
            fromDate: null,
            toDate: null,
        });
        setSelectedUsername("");
        setUniqueProgramNames([]);
        setDateError("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (dateError) {
            NotificationManager.notify({
                message: dateError,
                type: "error",
            });
            return;
        }

        // Ensure at least one filter is applied
        const hasFilters = filters.username || filters.programName || filters.fromDate || filters.toDate;
        if (!hasFilters) {
            NotificationManager.notify({
                message: "Please select at least one filter",
                type: "warning",
            });
            return;
        }

        onSearch(filters);
        setOpenModal(false);
    };

    const getActiveFiltersCount = () => {
        let count = 0;
        if (filters.username) count++;
        if (filters.programName) count++;
        if (filters.fromDate) count++;
        if (filters.toDate) count++;
        return count;
    };

    return (
        <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
                width: "100%",
                maxWidth: 800,
                p: 2,
                overflow: "hidden",
            }}
        >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h5">Filter Audit Logs</Typography>
                {getActiveFiltersCount() > 0 && (
                    <Chip
                        label={`${getActiveFiltersCount()} filter${getActiveFiltersCount() > 1 ? "s" : ""} active`}
                        color="primary"
                        size="small"
                    />
                )}
            </Box>

            <Divider sx={{ mb: 3 }} />

            {dateError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {dateError}
                </Alert>
            )}

            <Grid container spacing={4}>
                {/* Username Filter */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="medium">
                        <InputLabel id="username-label">Username</InputLabel>
                        <Select
                            labelId="username-label"
                            name="username"
                            id="username"
                            label="Username"
                            value={selectedUsername}
                            onChange={handleInputChange}
                            disabled={isProgramsLoading}
                        >
                            <MenuItem value="">
                                <em>All Users</em>
                            </MenuItem>
                            {uniqueUsernames.map((username) => (
                                <MenuItem key={username.creator} value={username.creator}>
                                    {username.creator_name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>

                {/* Program Filter */}
                <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="medium" disabled={!selectedUsername}>
                        <InputLabel id="program-label">Program Name</InputLabel>
                        <Select
                            labelId="program-label"
                            name="programName"
                            id="programName"
                            label="Program Name"
                            value={filters?.programName || ""}
                            onChange={handleInputChange}
                        >
                            <MenuItem value="">
                                <em>All Programs</em>
                            </MenuItem>
                            {uniqueProgramNames.map((program) => (
                                <MenuItem key={program.eventID} value={program.eventID}>
                                    {program.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    {!selectedUsername && (
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                            Select a username first to filter by program
                        </Typography>
                    )}
                </Grid>

                {/* Date Filters */}
                <Grid item xs={12} sm={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            label="Start Date"
                            value={filters?.fromDate}
                            onChange={(newValue) => handleInputChange(newValue, "fromDate")}
                            maxDate={currentDate}
                            slotProps={{
                                textField: {
                                    size: "medium",
                                    fullWidth: true,
                                },
                            }}
                        />
                    </LocalizationProvider>
                </Grid>

                <Grid item xs={12} sm={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            label="End Date"
                            value={filters?.toDate}
                            onChange={(newValue) => handleInputChange(newValue, "toDate")}
                            maxDate={currentDate}
                            minDate={filters?.fromDate}
                            slotProps={{
                                textField: {
                                    size: "medium",
                                    fullWidth: true,
                                },
                            }}
                        />
                    </LocalizationProvider>
                </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                <Button variant="text" onClick={handleClearFilters} disabled={getActiveFiltersCount() === 0}>
                    Clear All Filters
                </Button>

                <Box display="flex" gap={2} flexWrap="wrap">
                    <Button variant="outlined" onClick={() => setOpenModal(false)}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        type="submit"
                        color="primary"
                        disabled={getActiveFiltersCount() === 0 || !!dateError}
                    >
                        Apply Filters
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}

export default AuditLogModal;
