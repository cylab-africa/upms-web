import { Close } from "@mui/icons-material";
import { Box, Button, Divider, IconButton, Modal, Stack, Typography } from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import EventIcon from "@mui/icons-material/Event";
import GroupIcon from "@mui/icons-material/Group";
import PersonIcon from "@mui/icons-material/Person";
import UpdateIcon from "@mui/icons-material/Update";



function UpdateStatusModal({ open, onClose, currentRow, isProgramsLoading, onApprove, onReject }) {
    const isStartDatePassed = new Date(currentRow?.startDate) < new Date();

    const programInfo = [
        {
            label: "Program Name",
            value: currentRow?.name,
            icon: <EventIcon color="primary" />,
        },
        {
            label: "Number of Attendees",
            value: currentRow?.attendeesNumber,
            icon: <GroupIcon color="primary" />,
        },
        {
            label: "Created By",
            value: currentRow?.creatorName,
            icon: <PersonIcon color="primary" />,
        },

        {
            label: "Start Date",
            value: new Date(currentRow?.startDate).toDateString(),
            icon: <CalendarTodayIcon color="primary" />,
        },
        {
            label: "End Date",
            value: new Date(currentRow?.endDate).toDateString(),
            icon: <CalendarTodayIcon color="primary" />,
        },
        {
            label: "Program Status",
            value: currentRow?.status,
            icon: <UpdateIcon color="primary" />,
        },
    ];

    const renderActionButtons = () => {
        const isDisabled = isProgramsLoading || isStartDatePassed;

        switch (currentRow?.status?.toLowerCase()) {
            case "pending":
                return (
                    <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                        <Button
                            variant="contained"
                            color="success"
                            disabled={isDisabled}
                            onClick={() => onApprove(currentRow)}
                            sx={{ minWidth: 120 }}
                        >
                            Approve
                        </Button>
                        <Button
                            variant="contained"
                            color="error"
                            disabled={isDisabled}
                            onClick={() => onReject(currentRow)}
                            sx={{ minWidth: 120 }}
                        >
                            Reject
                        </Button>
                    </Stack>
                );

            case "approved":
                return (
                    <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                        <Button
                            variant="contained"
                            color="error"
                            disabled={isDisabled}
                            onClick={() => onReject(currentRow)}
                            sx={{ minWidth: 120 }}
                        >
                            Reject
                        </Button>
                    </Stack>
                );

            case "rejected":
                return (
                    <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                        <Button
                            variant="contained"
                            color="success"
                            disabled={isDisabled}
                            onClick={() => onApprove(currentRow)}
                            sx={{ minWidth: 120 }}
                        >
                            Approve
                        </Button>
                    </Stack>
                );

            default:
                return null;
        }
    };
    return (
        <Modal open={open} onClose={onClose}>
            <Box className="Modal" sx={{ p: 3, overflowY: "auto" }}>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 3,
                    }}
                >
                    <Typography variant="h5" component="h2">
                        Update Program Status
                    </Typography>
                    <Box className="CloseButton">
                        <IconButton onClick={onClose}>
                            <Close sx={{ color: "white" }} />
                        </IconButton>
                    </Box>
                </Box>
                <Divider />

                <Box>
                    {programInfo.map((info, index) => (
                        <Box
                            key={info.label + index}
                            sx={{
                                display: "flex",
                                gap: 1,
                                py: 1.5,
                                alignItems: "center",
                                borderBottom: "0.5px solid #eef",
                            }}
                        >
                            {info.icon}
                            <Typography variant="subtitle1" color="text.secondary">
                                {info.label}:
                            </Typography>
                            <Typography variant="body2">{info.value}</Typography>
                        </Box>
                    ))}
                </Box>

                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>{renderActionButtons()}</Box>

                {isStartDatePassed && (
                    <Typography color="error" sx={{ mt: 1, textAlign: "right" }}>
                        Cannot modify status: Program start date has passed
                    </Typography>
                )}
            </Box>
        </Modal>
    );
}

export default UpdateStatusModal;
