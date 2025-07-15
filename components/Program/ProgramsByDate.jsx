import { CalendarToday, Schedule } from "@mui/icons-material";
import { Box, Card, CardContent, Chip, Paper, Stack, Typography, alpha } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";
import Link from "next/link";
import { useState } from "react";

const ProgramsByDate = ({ programs = [] }) => {
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const today = dayjs();

    const handleDateChange = (newDate) => {
        setSelectedDate(newDate);
    };

    const isPastEvent = (date) => {
        return dayjs(date).isBefore(today, "day");
    };

    const formatTime = (dateStr) => {
        return dayjs(dateStr).format("hh:mm A");
    };

    const getFilteredPrograms = () => {
        return programs.filter((program) => {
            const programDate = dayjs(program.startDate);
            return programDate.format("YYYY-MM-DD") === selectedDate.format("YYYY-MM-DD");
        });
    };

    const filteredPrograms = getFilteredPrograms();

    return (
        <Box sx={{ height: "100%", backgroundColor: "grey.50" }}>
            {/* Header */}
            <Paper
                elevation={0}
                sx={{
                    borderRadius: 0,
                    borderBottom: 1,
                    borderColor: "divider",
                    backgroundColor: "white",
                }}
            >
                <Box sx={{ p: 3 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <CalendarToday fontSize="small" color="primary" />

                        <Typography variant="h6" fontWeight={600} color="text.primary">
                            Programs by Date
                        </Typography>
                    </Box>
                </Box>
            </Paper>

            {/* Calendar Section */}
            <Box sx={{ p: 3 }}>
                <Paper
                    elevation={0}
                    sx={{
                        borderRadius: 3,
                        border: 1,
                        borderColor: "divider",
                        overflow: "hidden",
                    }}
                >
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DateCalendar
                            value={selectedDate}
                            onChange={handleDateChange}
                            sx={{
                                width: "100%",
                                "& .MuiPickersDay-root": {
                                    borderRadius: 1.5,
                                },
                                "& .Mui-selected": {
                                    backgroundColor: "primary.main",
                                    "&:hover": {
                                        backgroundColor: "primary.dark",
                                    },
                                },
                            }}
                        />
                    </LocalizationProvider>
                </Paper>
            </Box>

            {/* Programs Section */}
            <Box sx={{ px: 3, pb: 3 }}>
                <Stack direction="row" alignItems="center" sx={{ mb: 3 }}>
                    <Box sx={{ flexGrow: 1 }} display={{ xs: "none", sm: "flex" }} alignItems="center" gap={1}>
                        <Schedule color="primary" fontSize="small" />
                        <Typography variant="body" fontWeight={600}>
                            {selectedDate.format("MMM D, YYYY")}
                        </Typography>
                    </Box>

                    <Chip
                        label={`${filteredPrograms.length} ${filteredPrograms.length === 1 ? "Program" : "Programs"}`}
                        size="small"
                        color="primary"
                        variant="outlined"
                    />
                </Stack>

                <Box sx={{ maxHeight: 400, overflowY: "auto" }}>
                    {filteredPrograms.length > 0 ? (
                        <Stack spacing={2}>
                            {filteredPrograms.map((program) => {
                                const isPast = isPastEvent(program.startDate);

                                return (
                                    <Card
                                        component={Link}
                                        href={`/admin/programs/${program._id}`}
                                        key={program._id}
                                        elevation={0}
                                        sx={{
                                            border: 1,
                                            borderColor: isPast ? "grey.300" : "divider",
                                            borderRadius: 3,
                                            cursor: "pointer",
                                            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                                            opacity: isPast ? 0.85 : 1,
                                            textDecoration: "none",
                                            display: "block",
                                            overflow: "hidden",
                                            position: "relative",
                                            backgroundColor: "background.paper",
                                            "&:hover": {
                                                transform: "translateY(-4px)",
                                                boxShadow: isPast
                                                    ? "0 4px 16px rgba(0,0,0,0.12)"
                                                    : "0 8px 25px rgba(25, 118, 210, 0.15)",
                                                borderColor: isPast ? "grey.400" : "primary.main",
                                            },
                                            "&::before": {
                                                content: '""',
                                                position: "absolute",
                                                left: 0,
                                                top: 0,
                                                bottom: 0,
                                                width: 2,
                                                background: isPast
                                                    ? "#4CAF50" // Solid green for completed
                                                    : "#1976D2", // Solid blue for upcoming
                                            },
                                        }}
                                    >
                                        <CardContent sx={{ p: 3, pl: 4 }}>
                                            <Stack spacing={2}>
                                                {/* Header with time and status */}
                                                <Stack
                                                    direction="row"
                                                    justifyContent="space-between"
                                                    alignItems="flex-start"
                                                >
                                                    <Box
                                                        sx={{
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            gap: 1,
                                                            px: 1.5,
                                                            py: 0.5,
                                                            borderRadius: 6,
                                                            backgroundColor: isPast
                                                                ? "rgba(76, 175, 80, 0.1)" // Light green background
                                                                : "rgba(25, 118, 210, 0.1)", // Light blue background
                                                            border: 1,
                                                            borderColor: isPast
                                                                ? "rgba(76, 175, 80, 0.3)" // Green border
                                                                : "rgba(25, 118, 210, 0.3)", // Blue border
                                                        }}
                                                    >
                                                        <Schedule
                                                            fontSize="small"
                                                            sx={{
                                                                color: isPast ? "#2E7D32" : "#1976D2", // Darker colors for better contrast
                                                            }}
                                                        />
                                                        <Typography
                                                            variant="caption"
                                                            fontWeight={600}
                                                            sx={{
                                                                color: isPast ? "#2E7D32" : "#1976D2", // Darker colors for better contrast
                                                            }}
                                                        >
                                                            {formatTime(program.startDate)}
                                                        </Typography>
                                                    </Box>

                                                    <Chip
                                                        label={isPast ? "Closed" : "Upcoming"}
                                                        size="small"
                                                        sx={{
                                                            backgroundColor: isPast
                                                                ? "rgba(76, 175, 80, 0.15)" // Light green for completed
                                                                : "rgba(25, 118, 210, 0.15)", // Light blue for upcoming
                                                            color: isPast ? "#1B5E20" : "#0D47A1", // Much darker text for better contrast
                                                            borderColor: isPast
                                                                ? "rgba(76, 175, 80, 0.5)"
                                                                : "rgba(25, 118, 210, 0.5)",
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                        }}
                                                        variant="outlined"
                                                    />
                                                </Stack>

                                                {/* Program name */}
                                                <Typography
                                                    variant="body1"
                                                    sx={{
                                                        fontWeight: 500,
                                                        color: isPast ? "#424242" : "#1565C0", // Much better contrast
                                                        lineHeight: 1.3,
                                                        mb: 0.5,
                                                    }}
                                                >
                                                    {program.name}
                                                </Typography>

                                                {/* Date info */}
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        color: "#616161", // Darker gray for better readability
                                                        fontWeight: 400,
                                                        letterSpacing: 0.5,
                                                        fontSize: "0.875rem",
                                                    }}
                                                >
                                                    {new Date(program.startDate).toLocaleDateString("en-US", {
                                                        weekday: "long",
                                                        month: "short",
                                                        day: "numeric",
                                                        year: "numeric",
                                                    })}
                                                </Typography>
                                            </Stack>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </Stack>
                    ) : (
                        <Paper
                            elevation={0}
                            sx={{
                                p: 6,
                                textAlign: "center",
                                border: 2,
                                borderStyle: "dashed",
                                borderColor: "grey.200",
                                borderRadius: 3,
                                backgroundColor: "grey.50",
                            }}
                        >
                            <CalendarToday sx={{ fontSize: 48, color: "grey.300", mb: 2 }} />
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                No Programs Scheduled
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                There are no programs scheduled for {selectedDate.format("MMM D, YYYY")}
                            </Typography>
                        </Paper>
                    )}
                </Box>
            </Box>
        </Box>
    );
};

export default ProgramsByDate;
