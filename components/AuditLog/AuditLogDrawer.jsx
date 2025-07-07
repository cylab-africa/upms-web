import CloseIcon from "@mui/icons-material/Close";
import { Box, Drawer, IconButton, Typography, Chip, Divider, Stack, Paper } from "@mui/material";
import { styled } from "@mui/material/styles";
import formatDate from "../DateFormatter";

const StyledDrawer = styled(Drawer)(({ theme }) => ({
    "& .MuiDrawer-paper": {
        width: 480,
        boxShadow: "0 16px 70px -12.125px rgba(0,0,0,0.3)",
        borderLeft: `1px solid ${theme.palette.divider}`,
    },
}));

const DrawerHeader = styled(Box)(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: theme.spacing(2, 3),
    backgroundColor: theme.palette.primary.main,
    // background: `linear-gradient(135deg, ${theme.palette.primary.main}08 0%, ${theme.palette.primary.main}03 100%)`,
    borderBottom: `1px solid ${theme.palette.divider}`,
    color: theme.palette.primary.contrastText,
    minHeight: 64,
}));

const ContentBox = styled(Box)(({ theme }) => ({
    flex: 1,
    padding: theme.spacing(3),
    overflow: "auto",
    background: theme.palette.background.default,
}));

const DetailSection = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(2.5),
    marginBottom: theme.spacing(2.5),
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: theme.spacing(1.5),
    background: theme.palette.background.paper,
    transition: "all 0.2s ease-in-out",
    "&:hover": {
        boxShadow: theme.shadows[2],
        transform: "translateY(-1px)",
    },
}));

const SectionLabel = styled(Typography)(({ theme }) => ({
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.5px",
    textTransform: "uppercase",
    color: theme.palette.text.secondary,
    marginBottom: theme.spacing(1),
}));

const MonospaceText = styled(Typography)(({ theme }) => ({
    fontFamily: "Consolas, 'Monaco', 'Liberation Mono', 'Courier New', monospace",
    fontSize: "0.875rem",
    background: theme.palette.grey[50],
    padding: theme.spacing(1.5),
    borderRadius: theme.spacing(1),
    border: `1px solid ${theme.palette.grey[200]}`,
    wordBreak: "break-all",
}));

const getLogTypeColor = (type) => {
    const colors = {
        CREATE: "success",
        UPDATE: "info",
        DELETE: "error",
        VIEW: "default",
        LOGIN: "primary",
        LOGOUT: "warning",
    };
    return colors[type?.toUpperCase()] || "default";
};

const getStatusColor = (active) => {
    return active ? "success" : "error";
};

function AuditLogDrawer({ open, onClose, selectedLog }) {
    if (!selectedLog) return null;

    return (
        <StyledDrawer
            open={open}
            onClose={onClose}
            anchor="right"
            variant="temporary"
            ModalProps={{
                keepMounted: false,
            }}
        >
            <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <DrawerHeader>
                    <Box>
                        <Typography variant="h6" component="h2" fontWeight={600}>
                            Audit Log Details
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            View complete log information
                        </Typography>
                    </Box>
                    <IconButton
                        onClick={onClose}
                        sx={{
                            color: "inherit",
                            "&:hover": {
                                backgroundColor: "rgba(255, 255, 255, 0.1)",
                            },
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DrawerHeader>

                {/* Content */}
                <ContentBox>
                    <Stack spacing={0}>
                        {/* Log ID Section */}
                        <DetailSection elevation={0}>
                            <SectionLabel>Log Identifier</SectionLabel>
                            <MonospaceText>{selectedLog._id}</MonospaceText>
                        </DetailSection>

                        {/* Activity Description */}
                        <DetailSection elevation={0}>
                            <SectionLabel>Activity Description</SectionLabel>
                            <Typography
                                variant="body1"
                                sx={{
                                    lineHeight: 1.7,
                                    color: "text.primary",
                                    fontSize: "0.95rem",
                                }}
                            >
                                {selectedLog.description}
                            </Typography>
                        </DetailSection>

                        {/* User Information */}
                        <DetailSection elevation={0}>
                            <SectionLabel>Performed By</SectionLabel>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Typography variant="body1" fontWeight={500} color="text.primary">
                                    {selectedLog.actor}
                                </Typography>
                                <Chip
                                    label="User"
                                    size="small"
                                    variant="outlined"
                                    sx={{ fontSize: "0.7rem", height: 20 }}
                                />
                            </Box>
                        </DetailSection>

                        {/* Log Type and Status Row */}
                        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2.5 }}>
                            <DetailSection elevation={0}>
                                <SectionLabel>Log Type</SectionLabel>
                                <Chip
                                    label={selectedLog.type}
                                    color={getLogTypeColor(selectedLog.type)}
                                    variant="filled"
                                    sx={{
                                        fontWeight: 600,
                                        fontSize: "0.75rem",
                                        letterSpacing: "0.5px",
                                        height: 28,
                                    }}
                                />
                            </DetailSection>

                            <DetailSection elevation={0}>
                                <SectionLabel>Status</SectionLabel>
                                <Chip
                                    label={selectedLog.active ? "Active" : "Inactive"}
                                    color={getStatusColor(selectedLog.active)}
                                    variant={selectedLog.active ? "filled" : "outlined"}
                                    sx={{
                                        fontWeight: 600,
                                        fontSize: "0.75rem",
                                        letterSpacing: "0.5px",
                                        height: 28,
                                    }}
                                />
                            </DetailSection>
                        </Box>

                        <Divider sx={{ my: 3 }} />

                        {/* Timestamp Information */}
                        <DetailSection elevation={0}>
                            <SectionLabel>Timeline</SectionLabel>
                            <Stack spacing={2}>
                                <Box>
                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        Created
                                    </Typography>
                                    <Typography variant="body1" fontWeight={500}>
                                        {formatDate(selectedLog.createdAt, true)}
                                    </Typography>
                                </Box>

                                {selectedLog.updatedAt && selectedLog.updatedAt !== selectedLog.createdAt && (
                                    <Box>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            Last Updated
                                        </Typography>
                                        <Typography variant="body1" fontWeight={500}>
                                            {formatDate(selectedLog.updatedAt, true)}
                                        </Typography>
                                    </Box>
                                )}
                            </Stack>
                        </DetailSection>

                        {/* Additional metadata if available */}
                        {selectedLog.metadata && (
                            <DetailSection elevation={0}>
                                <SectionLabel>Additional Information</SectionLabel>
                                <MonospaceText>{JSON.stringify(selectedLog.metadata, null, 2)}</MonospaceText>
                            </DetailSection>
                        )}
                    </Stack>
                </ContentBox>
            </Box>
        </StyledDrawer>
    );
}

export default AuditLogDrawer;
