import { History } from "@mui/icons-material";
import { Box, Divider, Stack, Typography } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";
import Link from "next/link";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { selectProgramsByDate } from "../../lib/features/program/programSlice";

const ProgramsByDate = ({ programs = [] }) => {
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const today = dayjs();

    // const filteredPrograms = useSelector((state) =>
    //     selectProgramsByDate(state, selectedDate)
    // );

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
            // if (program.status === "APPROVED" || program.status === "PENDING") {
            return (
                programDate.format("YYYY-MM-DD") ===
                selectedDate.format("YYYY-MM-DD")
            );
            // }
        });
    };

    const filteredPrograms = getFilteredPrograms();

    return (
        <Box sx={{ height: "100%" }}>
            <Box sx={{ padding: 2 }}>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 2,
                    }}
                >
                    <Stack direction="row" spacing={1} alignItems="center">
                        <History color="primary" />
                        <Typography variant="h6">Programs by Date</Typography>
                    </Stack>
                </Box>
            </Box>

            <Box sx={{ px: 2 }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateCalendar
                        value={selectedDate}
                        onChange={handleDateChange}
                        sx={{ width: "100%" }}
                    />
                </LocalizationProvider>
                <Divider sx={{ my: 2 }} />
            </Box>

            <Box sx={{ px: 2 }}>
                <Typography variant="h6" gutterBottom>
                    Programs on {selectedDate.format("MMM D, YYYY")}
                </Typography>

                <Box sx={{ maxHeight: 360, overflowY: "auto", mt: 2 }}>
                    {filteredPrograms.length > 0 ? (
                        filteredPrograms.map((program) => {
                            const isPast = isPastEvent(program.startDate);

                            return (
                                <Link
                                    href={`/admin/programs/${program._id}`}
                                    key={program._id}
                                    passHref
                                >
                                    <Box
                                        sx={{
                                            py: 2,
                                            transition: "all 0.2s ease-in-out",
                                            // backgroundColor: isPast ? "grey.100" : "white",
                                            "&:hover": {
                                                backgroundColor: "grey.50",
                                            },
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 2,
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    minWidth: 70,
                                                    textAlign: "center",
                                                    padding: 1,
                                                    borderRadius: 1,
                                                    backgroundColor: isPast
                                                        ? "grey.500"
                                                        : "primary.light",
                                                    color: "white",
                                                }}
                                            >
                                                <Typography variant="caption">
                                                    {formatTime(
                                                        program.startDate
                                                    )}
                                                </Typography>
                                            </Box>

                                            <Box sx={{ flex: 1 }}>
                                                <Typography
                                                    variant="h6"
                                                    fontSize={"1rem"}
                                                    sx={{
                                                        color: isPast
                                                            ? "text.secondary"
                                                            : "primary.main",
                                                        "&:hover": {
                                                            color: "primary.dark",
                                                        },
                                                    }}
                                                >
                                                    {program.name}
                                                </Typography>

                                                <Typography
                                                    //   variant="body2"
                                                    pt={1}
                                                    fontSize={"14px"}
                                                    color={
                                                        isPast
                                                            ? "text.secondary"
                                                            : "text.primary"
                                                    }
                                                >
                                                    {/* Status: {program.status} */}
                                                    {new Date(
                                                        program.startDate
                                                    ).toLocaleDateString(
                                                        "en-US",
                                                        {
                                                            weekday: "short",
                                                            year: "numeric",
                                                            month: "long",
                                                            day: "numeric",
                                                        }
                                                    )}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Divider />
                                </Link>
                            );
                        })
                    ) : (
                        <Typography
                            color="textSecondary"
                            textAlign={"left"}
                            align="center"
                            sx={{ py: 2 }}
                        >
                            No programs scheduled for this date
                        </Typography>
                    )}
                </Box>
            </Box>
        </Box>
    );
};

export default ProgramsByDate;
