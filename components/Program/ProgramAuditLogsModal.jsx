import {
    Add as AddIcon,
    Cancel as CancelIcon,
    Check as CheckIcon,
    Close as CloseIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Event as EventIcon,
    History as HistoryIcon,
    Person as PersonIcon,
    Security as SecurityIcon,
    Update as UpdateIcon
} from "@mui/icons-material";
import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Paper,
    Stack,
    Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";
import { useFilterAuditLogsMutation } from "../../lib/features/audit-logs/auditLogApi";
import NotificationManager from "../../lib/NotificationManager";
import formatDate from "../DateFormatter";

const ProgramAuditLogsModal = ({ open, onClose, program }) => {
    const theme = useTheme();
    const [auditLogs, setAuditLogs] = useState([]);

    const [filterAuditLogs, { isLoading, error }] = useFilterAuditLogsMutation();

    useEffect(() => {
        if (open && program?.id) {
            fetchProgramAuditLogs();
        }
    }, [open, program?.id]);

    const fetchProgramAuditLogs = async () => {
        try {
            const result = await filterAuditLogs({
                object: program.id,
                limit: 50, // Increased for testing with many logs
            }).unwrap();

            let logs = [];
            if (result?.ids && result?.entities) {
                logs = result.ids.map((id) => result.entities[id]);
            }

            setAuditLogs(logs);
        } catch (err) {
            console.error("Failed to fetch audit logs:", err);
            NotificationManager.notify({
                message: err?.data?.message || "Failed to fetch program audit logs",
                type: "error",
            });
        }
    };

    const getActionIcon = (type, description) => {
        const iconProps = { sx: { fontSize: 16 } };

        if (type?.toLowerCase().includes("create") || description?.toLowerCase().includes("created")) {
            return <AddIcon {...iconProps} />;
        }
        if (type?.toLowerCase().includes("update") || description?.toLowerCase().includes("updated")) {
            return <UpdateIcon {...iconProps} />;
        }
        if (type?.toLowerCase().includes("edit") || description?.toLowerCase().includes("edited")) {
            return <EditIcon {...iconProps} />;
        }
        if (type?.toLowerCase().includes("approve") || description?.toLowerCase().includes("approved")) {
            return <CheckIcon {...iconProps} />;
        }
        if (type?.toLowerCase().includes("reject") || description?.toLowerCase().includes("rejected")) {
            return <CancelIcon {...iconProps} />;
        }
        if (type?.toLowerCase().includes("delete") || description?.toLowerCase().includes("deleted")) {
            return <DeleteIcon {...iconProps} />;
        }
        if (type?.toLowerCase().includes("access") || description?.toLowerCase().includes("accessed")) {
            return <SecurityIcon {...iconProps} />;
        }

        return <EventIcon {...iconProps} />;
    };

    const getActionColor = (type, description) => {
        if (type?.toLowerCase().includes("create") || description?.toLowerCase().includes("created")) {
            return "#10B981"; // Green
        }
        if (type?.toLowerCase().includes("update") || description?.toLowerCase().includes("updated")) {
            return "#3B82F6"; // Blue
        }
        if (type?.toLowerCase().includes("edit") || description?.toLowerCase().includes("edited")) {
            return "#8B5CF6"; // Purple
        }
        if (type?.toLowerCase().includes("approve") || description?.toLowerCase().includes("approved")) {
            return "#10B981"; // Green
        }
        if (type?.toLowerCase().includes("reject") || description?.toLowerCase().includes("rejected")) {
            return "#EF4444"; // Red
        }
        if (type?.toLowerCase().includes("delete") || description?.toLowerCase().includes("deleted")) {
            return "#EF4444"; // Red
        }
        if (type?.toLowerCase().includes("access") || description?.toLowerCase().includes("accessed")) {
            return "#F59E0B"; // Orange
        }

        return "#6B7280"; // Gray
    };

    const getActorInitials = (actor) => {
        if (!actor) return "U";

        if (typeof actor === "string" && actor.includes(" ")) {
            return actor
                .split(" ")
                .map((word) => word.charAt(0))
                .join("")
                .toUpperCase();
        }

        return actor.charAt(0).toUpperCase();
    };

    const formatAuditLogDescription = (log) => {
        if (log.description) {
            return log.description;
        }
        const type = log.type || "ACTION";
        return `${type.toLowerCase().replace(/_/g, " ")} performed on program`;
    };

    const getActionTypeDisplay = (type) => {
        if (!type) return "Action";
        return type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
    };

    const handleClose = () => {
        setAuditLogs([]);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 2,
                    minHeight: "70vh",
                    maxHeight: "85vh",
                },
            }}
        >
            {/* Clean Header */}
            <DialogTitle sx={{ pb: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack direction="row" alignItems="center" spacing={2}>
                        <HistoryIcon color="primary" sx={{ fontSize: 28 }} />
                        <Box>
                            <Typography variant="h6" fontWeight={600}>
                                Audit Trail
                            </Typography>
                        </Box>
                    </Stack>
                    <IconButton onClick={handleClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <DialogContent sx={{ p: 0 }}>
                {isLoading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 300 }}>
                        <CircularProgress />
                    </Box>
                ) : error ? (
                    <Box sx={{ p: 3 }}>
                        <Alert severity="error">{error?.data?.message || "Failed to load audit logs"}</Alert>
                    </Box>
                ) : auditLogs.length === 0 ? (
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            minHeight: 300,
                            p: 3,
                        }}
                    >
                        <HistoryIcon sx={{ fontSize: 48, color: "text.disabled", mb: 2 }} />
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                            No Audit Logs Found
                        </Typography>
                        <Typography variant="body2" color="text.disabled" textAlign="center">
                            Activity will appear here as actions are performed on this program.
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ p: 3 }}>
                        {/* Program Summary */}
                        <Paper
                            elevation={0}
                            sx={{
                                p: 2.5,
                                mb: 3,
                                bgcolor: alpha(theme.palette.primary.main, 0.04),
                                border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                                borderRadius: 2,
                            }}
                        >
                            <Stack direction="row" alignItems="center" spacing={2}>
                                <EventIcon color="primary" />
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        {program?.name}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        Program Creator: {program?.creatorName}
                                    </Typography>
                                </Box>
                                <Chip
                                    label={`${auditLogs?.length} activities`}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                />
                            </Stack>
                        </Paper>

                        {/* Compact Timeline */}
                        <Box sx={{ position: "relative" }}>
                            {/* Timeline Line */}
                            <Box
                                sx={{
                                    position: "absolute",
                                    left: 20,
                                    top: 0,
                                    bottom: 0,
                                    width: 2,
                                    bgcolor: theme.palette.divider,
                                }}
                            />

                            {/* Timeline Items */}
                            <Stack spacing={0}>
                                {auditLogs.map((log, index) => (
                                    <Box
                                        key={log._id || index}
                                        sx={{ position: "relative", pb: index === auditLogs.length - 1 ? 0 : 3 }}
                                    >
                                        {/* Timeline Dot */}
                                        <Box
                                            sx={{
                                                position: "absolute",
                                                left: 12,
                                                top: 8,
                                                width: 16,
                                                height: 16,
                                                borderRadius: "50%",
                                                bgcolor: getActionColor(log.type, log.description),
                                                border: `3px solid ${theme.palette.background.paper}`,
                                                boxShadow: `0 0 0 2px ${getActionColor(log.type, log.description)}20`,
                                                zIndex: 1,
                                            }}
                                        />

                                        {/* Content */}
                                        <Box sx={{ ml: 5, pl: 2 }}>
                                            <Paper
                                                elevation={0}
                                                sx={{
                                                    p: 2.5,
                                                    border: `1px solid ${theme.palette.divider}`,
                                                    borderRadius: 1.5,
                                                    transition: "all 0.2s ease",
                                                    "&:hover": {
                                                        boxShadow: theme.shadows[2],
                                                        borderColor: alpha(theme.palette.primary.main, 0.3),
                                                    },
                                                }}
                                            >
                                                <Stack spacing={1.5}>
                                                    {/* Main Content Row */}
                                                    <Stack direction="row" alignItems="flex-start" spacing={2}>
                                                        <Avatar
                                                            sx={{
                                                                width: 32,
                                                                height: 32,
                                                                fontSize: "0.875rem",
                                                                fontWeight: 600,
                                                                bgcolor: getActionColor(log.type, log.description),
                                                            }}
                                                        >
                                                            {getActorInitials(log.actor)}
                                                        </Avatar>

                                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                                            <Typography
                                                                variant="body1"
                                                                sx={{ fontWeight: 500, lineHeight: 1.4, mb: 0.5 }}
                                                            >
                                                                {formatAuditLogDescription(log)}
                                                            </Typography>

                                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                                <PersonIcon
                                                                    sx={{ fontSize: 14, color: "text.secondary" }}
                                                                />
                                                                <Typography variant="body2" color="text.secondary">
                                                                    {log.actor || "Unknown User"}
                                                                </Typography>
                                                            </Stack>
                                                        </Box>

                                                        <Box sx={{ textAlign: "right" }}>
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                                sx={{ display: "block", fontWeight: 500 }}
                                                            >
                                                                {formatDate(log.createdAt, true)}
                                                            </Typography>
                                                        </Box>
                                                    </Stack>

                                                    {/* Action Type Tag */}
                                                    <Stack
                                                        direction="row"
                                                        justifyContent="space-between"
                                                        alignItems="center"
                                                    >
                                                        <Chip
                                                            icon={getActionIcon(log.type, log.description)}
                                                            label={getActionTypeDisplay(log.type)}
                                                            size="small"
                                                            sx={{
                                                                height: 24,
                                                                fontSize: "0.75rem",
                                                                fontWeight: 500,
                                                                bgcolor: alpha(
                                                                    getActionColor(log.type, log.description),
                                                                    0.1
                                                                ),
                                                                color: getActionColor(log.type, log.description),
                                                                border: `1px solid ${alpha(
                                                                    getActionColor(log.type, log.description),
                                                                    0.2
                                                                )}`,
                                                                "& .MuiChip-icon": {
                                                                    color: "inherit",
                                                                },
                                                            }}
                                                        />
                                                    </Stack>
                                                </Stack>
                                            </Paper>
                                        </Box>
                                    </Box>
                                ))}
                            </Stack>
                        </Box>
                    </Box>
                )}
            </DialogContent>

            <DialogActions sx={{ p: 3, borderTop: `1px solid ${theme.palette.divider}` }}>
                <Button onClick={handleClose} variant="contained" sx={{ textTransform: "none", fontWeight: 600 }}>
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ProgramAuditLogsModal;
