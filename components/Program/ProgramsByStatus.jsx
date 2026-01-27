import { AccessTime, CalendarToday, Circle, FeedOutlined } from "@mui/icons-material";
import { Box, Card, CardContent, Chip, Paper, Stack, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import Link from "next/link";
import { useSelector } from "react-redux";
import { selectCurrentRole } from "../../lib/features/auth/authSlice";

const ProgramsByStatus = ({ programs }) => {
    const theme = useTheme();
    const today = new Date();

    const role = useSelector(selectCurrentRole);
    const userRole = role === "event_admin" ? "program_admin" : role;

    const ongoingPrograms =
        programs?.filter((program) => {
            if (program.status === "APPROVED") {
                const startDate = new Date(program.startDate);
                const endDate = new Date(program.endDate);
                return !program.isClosed && startDate <= today && endDate >= today;
            }
        }) || [];

    const closedPrograms =
        programs?.filter((program) => {
            if (program.status === "APPROVED") {
                const endDate = new Date(program.endDate);
                return program.isClosed && endDate < today;
            }
        }) || [];

    const combinedPrograms = [...ongoingPrograms, ...closedPrograms].slice(0, 10);

    const formatTime = (dateStr) => {
        return new Date(dateStr).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    const isToday = (dateStr) => {
        const date = new Date(dateStr);
        return date.toDateString() === today.toDateString();
    };

    const getStatusColor = (status) => {
        return status === "Ongoing"
            ? { bg: theme.palette.success.main, text: "#fff" }
            : { bg: alpha(theme.palette.grey[500], 0.2), text: theme.palette.grey[600] };
    };

    return (
        <Paper
            elevation={0}
            sx={{
                p: 0,
                height: "100%",
                border: `1px solid ${theme.palette.divider}`,
                overflow: "hidden",
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    py: 2,
                    px: 3,
                    // background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(
                    //     theme.palette.primary.main,
                    //     0.05
                    // )} 100%)`,
                    // borderBottom: `1px solid ${theme.palette.divider}`,
                }}
            >
                <Stack direction="row" alignItems="center" spacing={2}>
                    <Box
                        sx={{
                            borderRadius: 2,
                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            color: theme.palette.primary.main,
                        }}
                    >
                        <FeedOutlined />
                    </Box>
                    <Box>
                        <Typography variant="h6" fontWeight={600} color="text.primary">
                            Administered Programs
                        </Typography>
                    </Box>
                </Stack>
            </Box>

            {/* Content */}
            <Box
                sx={{
                    height: "400px",
                    overflowY: "auto",
                    p: 2,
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
                {combinedPrograms.length > 0 ? (
                    <Stack spacing={2}>
                        {combinedPrograms.map((program) => {
                            const status = program.isClosed ? "Closed" : "Ongoing";
                            const statusColor = getStatusColor(status);
                            const startsToday = isToday(program.startDate);
                            const endsToday = isToday(program.endDate);

                            return (
                                <Link
                                    key={program._id}
                                    href={`/${encodeURIComponent(userRole)}/programs/${program._id}`}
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
                                                                    fontSize: "12px !important",
                                                                }}
                                                            />
                                                        }
                                                        label={status}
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

                                                {/* Date and time info */}
                                                <Stack direction="row" spacing={3} alignItems="center">
                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <CalendarToday sx={{ fontSize: 16, color: "text.secondary" }} />
                                                        <Typography variant="body2" color="text.secondary">
                                                            {formatDate(program.startDate)}
                                                        </Typography>
                                                    </Stack>

                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <AccessTime sx={{ fontSize: 16, color: "text.secondary" }} />
                                                        <Typography variant="body2" color="text.secondary">
                                                            {formatTime(program.startDate)}
                                                        </Typography>
                                                    </Stack>
                                                </Stack>

                                                {/* Today indicators */}
                                                {(startsToday || endsToday) && (
                                                    <Chip
                                                        label={startsToday ? "Starts Today" : "Ends Today"}
                                                        size="small"
                                                        sx={{
                                                            backgroundColor: alpha(theme.palette.warning.main, 0.1),
                                                            color: theme.palette.warning.main,
                                                            fontWeight: 500,
                                                            alignSelf: "flex-start",
                                                            fontSize: "0.7rem",
                                                            height: 22,
                                                        }}
                                                    />
                                                )}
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
                            height: "100%",
                            textAlign: "center",
                            py: 4,
                        }}
                    >
                        <FeedOutlined
                            sx={{
                                fontSize: 48,
                                color: "text.disabled",
                                mb: 2,
                            }}
                        />
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                            No Programs Found
                        </Typography>
                        <Typography variant="body2" color="text.disabled">
                            No programs match the selected criteria
                        </Typography>
                    </Box>
                )}
            </Box>
        </Paper>
    );
};

export default ProgramsByStatus;
