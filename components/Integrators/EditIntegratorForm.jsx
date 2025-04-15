import {
    Alert,
    AlertTitle,
    Box,
    FormControl,
    IconButton,
    LinearProgress,
    MenuItem,
    Paper,
    Select,
    Stack,
    TextField,
    Typography,
    alpha,
} from "@mui/material";
import { useEffect, useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import Button from "../Button/Button";

import { ContentCopyOutlined, KeyOutlined, SaveOutlined } from "@mui/icons-material";
import {
    useRegenerateApiKeyMutation,
    useUpdateIntegratorMutation,
} from "../../lib/features/integrators/integratorsSlice";

export default function EditIntegratorForm({ onClose, integrator, webhookTypes }) {
    const [formData, setFormData] = useState({
        name: "",
        webhookUrl: "",
        webhookUrlType: "",
    });

    const [updateIntegrator, { isLoading: isUpdating, error: updateError }] = useUpdateIntegratorMutation();
    const [regenerateApiKey, { isLoading: isRegenerating }] = useRegenerateApiKeyMutation();

    const [newApiKey, setNewApiKey] = useState(null);

    useEffect(() => {
        if (integrator) {
            setFormData({
                name: integrator.name || "",
                webhookUrl: integrator.webhookUrl || "",
                webhookUrlType: integrator.webhookUrlType || "",
            });
        }
    }, [integrator]);

    const handleChange = (evt) => {
        setFormData((prev) => ({
            ...prev,
            [evt.target.name]: evt.target.value,
        }));
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        NotificationManager.notify({
            message: "Copied to clipboard!",
            type: "success",
        });
    };

    const handleFormSubmission = async () => {
        try {
            const result = await updateIntegrator({
                integratorId: integrator._id,
                data: formData,
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "Integrator updated successfully",
                type: "success",
            });

            if (onClose) onClose();
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to update integrator",
                type: "error",
            });
        }
    };

    const handleRegenerateApiKey = async () => {
        try {
            const result = await regenerateApiKey(integrator._id).unwrap();

            setNewApiKey(result.data?.apiKey);

            NotificationManager.notify({
                message: result.message || "API key regenerated successfully",
                type: "success",
            });
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to regenerate API key",
                type: "error",
            });
        }
    };

    const loading = isUpdating || isRegenerating;

    return (
        <Box sx={{ width: "100%", maxWidth: 550 }}>
            <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="h5" sx={{ fontWeight: 600, color: "primary.main" }}>
                    Edit Integrator
                </Typography>
            </Box>

            {updateError && (
                <Alert severity="error" sx={{ mt: 1, mb: 2, borderRadius: "8px" }}>
                    {updateError.data?.message}
                </Alert>
            )}

            {/* Info section */}
            <Paper
                elevation={0}
                sx={{
                    p: 2,
                    mb: 3,
                    borderRadius: "10px",
                    bgcolor: (theme) => alpha(theme.palette.background.paper, 0.7),
                    border: "1px solid",
                    borderColor: "divider",
                }}
            >
                <Stack spacing={1}>
                    <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                        <Box component="span" sx={{ fontWeight: 600, minWidth: 110 }}>
                            Created:
                        </Box>
                        {new Date(integrator.createdAt).toLocaleString()}
                    </Typography>

                    {integrator.updatedAt && (
                        <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                            <Box component="span" sx={{ fontWeight: 600, minWidth: 110 }}>
                                Last Updated:
                            </Box>
                            {new Date(integrator.updatedAt).toLocaleString()}
                        </Typography>
                    )}
                </Stack>
            </Paper>

            {newApiKey && (
                <Alert
                    severity="warning"
                    variant="filled"
                    sx={{
                        mt: 2,
                        mb: 3,
                        borderRadius: "10px",
                    }}
                >
                    <AlertTitle sx={{ fontWeight: 600 }}>New API Key Generated</AlertTitle>
                    <Typography variant="body2" sx={{ mb: 1.5 }}>
                        This key will only be shown once. Save it now!
                    </Typography>
                    <Box
                        sx={{
                            display: "flex",
                            width: "100%",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 2,
                        }}
                    >
                        <TextField
                            fullWidth
                            variant="outlined"
                            size="small"
                            value={newApiKey}
                            InputProps={{
                                readOnly: true,
                                sx: {
                                    fontFamily: "monospace",
                                    fontSize: "0.85rem",
                                    bgcolor: "#fff",
                                    borderRadius: "6px",
                                    py: 0.5,
                                    minWidth: "320px",
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "rgba(0, 0, 0, 0.12)",
                                    },
                                    "& .MuiOutlinedInput-input": {
                                        overflow: "visible",
                                        textOverflow: "clip",
                                        whiteSpace: "normal",
                                        wordBreak: "break-all",
                                    },
                                },
                            }}
                        />
                        <Box sx={{ alignSelf: "flex-end", mt: 1 }}>
                            <IconButton
                                onClick={() => copyToClipboard(newApiKey)}
                                sx={{
                                    bgcolor: "background.paper",
                                    "&:hover": {
                                        bgcolor: "background.default",
                                    },
                                }}
                            >
                                <ContentCopyOutlined />
                            </IconButton>
                        </Box>
                    </Box>
                </Alert>
            )}

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    handleFormSubmission();
                }}
            >
                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        mb: 3,
                        borderRadius: "10px",
                        boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)",
                    }}
                >
                    <FormControl sx={{ mb: 2.5 }} fullWidth variant="outlined">
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Name
                        </Typography>
                        <TextField
                            disabled={loading}
                            id="name"
                            name="name"
                            size="small"
                            value={formData.name}
                            onChange={handleChange}
                            fullWidth
                            placeholder="Enter integrator name"
                            variant="outlined"
                            required
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: "8px",
                                },
                            }}
                        />
                    </FormControl>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <FormControl fullWidth variant="outlined">
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                                Webhook URL
                            </Typography>
                            <TextField
                                disabled={loading}
                                id="webhookUrl"
                                name="webhookUrl"
                                type="url"
                                size="small"
                                value={formData.webhookUrl}
                                onChange={handleChange}
                                fullWidth
                                placeholder="https://example.com/webhook"
                                variant="outlined"
                                required
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "8px",
                                    },
                                    fontSize: "0.875rem",
                                }}
                            />
                        </FormControl>

                        <FormControl sx={{ minWidth: "120px" }} variant="outlined">
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                                Method
                            </Typography>
                            <Select
                                disabled={loading}
                                id="webhookUrlType"
                                name="webhookUrlType"
                                size="small"
                                value={formData.webhookUrlType}
                                onChange={handleChange}
                                displayEmpty
                                required
                                fullWidth
                                sx={{
                                    borderRadius: "8px",
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "rgba(0, 0, 0, 0.23)",
                                    },
                                    fontSize: "0.875rem",
                                }}
                            >
                                <MenuItem disabled value="">
                                    Method
                                </MenuItem>
                                {webhookTypes?.map((type) => (
                                    <MenuItem key={type} value={type}>
                                        {type}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                </Paper>

                <Box sx={{ mt: 4, display: "flex", justifyContent: "space-between" }}>
                    <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<KeyOutlined />}
                        onClick={handleRegenerateApiKey}
                        disabled={loading}
                        sx={{
                            borderRadius: "8px",
                            textTransform: "none",

                            px: 2,
                        }}
                    >
                        {isRegenerating ? "Regenerating..." : "Regenerate API Key"}
                    </Button>

                    <Box sx={{ display: "flex", gap: 2 }}>
                        <Button
                            type="submit"
                            disabled={loading}
                            startIcon={<SaveOutlined />}
                            sx={{
                                borderRadius: "8px",
                                textTransform: "none",

                                boxShadow: 2,
                            }}
                        >
                            {isUpdating ? "Saving..." : "Save Changes"}
                        </Button>
                    </Box>
                </Box>

                {loading && (
                    <Box sx={{ mt: 3, borderRadius: "4px", overflow: "hidden" }}>
                        <LinearProgress sx={{ height: "4px" }} />
                    </Box>
                )}
            </form>
        </Box>
    );
}
