import { CalendarToday, Circle, Schedule } from "@mui/icons-material";
import { Box, Card, CardContent, Chip, Paper, Stack, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";

import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";
import Link from "next/link";
import { useState } from "react";

const ProgramsByDate = ({ programs = [] }) => {
    const theme = useTheme();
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
        return programs?.filter((program) => {
            const programDate = dayjs(program.startDate);
            return programDate.format("YYYY-MM-DD") === selectedDate.format("YYYY-MM-DD");
        });
    };

    const filteredPrograms = getFilteredPrograms();

    return (
        <Paper
            elevation={0}
            sx={{
                height: "100%",
                border: `1px solid ${theme.palette.divider}`,
                overflow: "hidden",
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    px: 3,
                    py: 2,
                    // background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(
                    //     theme.palette.primary.main,
                    //     0.05
                    // )} 100%)`,
                    // borderBottom: `1px solid ${theme.palette.divider}`,
                }}
            >
                <Stack direction="row" alignItems="center" spacing={1.5}>
                    <CalendarToday sx={{ fontSize: 20, color: "primary.main" }} />
                    <Typography variant="h6" fontWeight={600} color="text.primary">
                        Programs by Date
                    </Typography>
                </Stack>
            </Box>

            {/* Calendar Section */}
            <Box sx={{ p: 3, borderBottom: `1px solid ${theme.palette.divider}` }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateCalendar
                        value={selectedDate}
                        onChange={handleDateChange}
                        sx={{
                            width: "100%",
                            maxHeight: "100%",
                            "& .MuiPickersDay-root": {
                                borderRadius: 1,
                                fontSize: "0.875rem",
                            },
                            "& .Mui-selected": {
                                backgroundColor: "primary.main",
                                fontWeight: 600,
                                "&:hover": {
                                    backgroundColor: "primary.dark",
                                },
                            },
                        }}
                    />
                </LocalizationProvider>
            </Box>

            {/* Programs Section */}
            <Box sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2.5, py: 1 }}>
                    <Typography variant="body2" fontWeight={600} color="text.secondary">
                        {selectedDate.format("MMMM D, YYYY")}
                    </Typography>
                    <Chip
                        label={`${filteredPrograms?.length} ${filteredPrograms?.length === 1 ? "Program" : "Programs"}`}
                        size="small"
                        sx={{
                            height: 24,
                            fontSize: "0.75rem",
                            fontWeight: 500,
                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            color: "primary.main",
                            border: "none",
                        }}
                    />
                </Stack>

                <Box
                    sx={{
                        maxHeight: 320,
                        overflowY: "auto",
                        "&::-webkit-scrollbar": {
                            width: "4px",
                        },
                        "&::-webkit-scrollbar-track": {
                            backgroundColor: "transparent",
                        },
                        "&::-webkit-scrollbar-thumb": {
                            backgroundColor: alpha(theme.palette.primary.main, 0.3),
                            borderRadius: "20px",
                        },
                        "&::-webkit-scrollbar-thumb:hover": {
                            backgroundColor: alpha(theme.palette.primary.main, 0.5),
                        },
                    }}
                >
                    {filteredPrograms?.length > 0 ? (
                        <Stack spacing={2}>
                            {filteredPrograms?.map((program) => {
                                const isPast = isPastEvent(program.startDate);
                                const statusColor = isPast
                                    ? { bg: theme.palette.grey[300], text: theme.palette.grey[700] }
                                    : { bg: theme.palette.success.main, text: "#fff" };

                                return (
                                    <Link
                                        key={program._id}
                                        href={`/admin/programs/${program._id}`}
                                        style={{ textDecoration: "none" }}
                                    >
                                        <Card
                                            variant="outlined"
                                            sx={{
                                                cursor: "pointer",
                                                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                                                border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                                                "&:hover": {
                                                    transform: "translateY(-2px)",
                                                    boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.15)}`,
                                                    borderColor: alpha(theme.palette.primary.main, 0.3),
                                                },
                                            }}
                                        >
                                            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                                                <Stack spacing={2}>
                                                    <Stack
                                                        direction="row"
                                                        justifyContent="space-between"
                                                        alignItems="flex-start"
                                                    >
                                                        <Typography
                                                            variant="subtitle1"
                                                            fontWeight={600}
                                                            sx={{
                                                                color: "text.primary",
                                                                lineHeight: 1.3,
                                                                flex: 1,
                                                                mr: 2,
                                                            }}
                                                        >
                                                            {program.name}
                                                        </Typography>
                                                        <Chip
                                                            icon={
                                                                <Circle
                                                                    sx={{
                                                                        fontSize: "10px !important",
                                                                        color: !isPast
                                                                            ? "white !important"
                                                                            : "text.secondary",
                                                                    }}
                                                                />
                                                            }
                                                            label={isPast ? "Closed" : "Ongoing"}
                                                            size="small"
                                                            sx={{
                                                                backgroundColor: statusColor.bg,
                                                                color: statusColor.text,
                                                                fontWeight: 500,
                                                                fontSize: "0.75rem",
                                                                height: 24,
                                                            }}
                                                        />
                                                    </Stack>

                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <Schedule sx={{ fontSize: 16, color: "text.secondary" }} />
                                                        <Typography variant="body2" color="text.secondary">
                                                            {formatTime(program.startDate)}
                                                        </Typography>
                                                    </Stack>
                                                </Stack>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                );
                            })}
                        </Stack>
                    ) : (
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                py: 6,
                                textAlign: "center",
                            }}
                        >
                            <CalendarToday
                                sx={{
                                    fontSize: 48,
                                    color: "text.disabled",
                                    mb: 2,
                                }}
                            />
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                No Programs Scheduled
                            </Typography>
                            <Typography variant="body2" color="text.disabled">
                                No programs on this date
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Box>
        </Paper>
    );
};

export default ProgramsByDate;
