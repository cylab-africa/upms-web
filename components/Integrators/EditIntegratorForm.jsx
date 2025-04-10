import { useState, useEffect } from "react";
import {
    Box,
    TextField,
    FormControl,
    FormHelperText,
    Typography,
    LinearProgress,
    Divider,
    Alert,
    AlertTitle,
    InputAdornment,
    Tooltip,
    IconButton,
    Chip,
} from "@mui/material";
import Button from "../Button/Button";
import NotificationManager from "../../lib/NotificationManager";

import { ContentCopyOutlined, InfoOutlined, KeyOutlined } from "@mui/icons-material";
import {
    useRegenerateApiKeyMutation,
    useUpdateIntegratorMutation,
} from "../../lib/features/integrators/integratorsSlice";

export default function EditIntegratorForm({ onClose, integrator }) {
    const [formData, setFormData] = useState({
        name: "",
        code: "",
    });

    const [updateIntegrator, { isLoading: isUpdating, error: updateError }] = useUpdateIntegratorMutation();
    const [regenerateApiKey, { isLoading: isRegenerating }] = useRegenerateApiKeyMutation();
    const [newApiKey, setNewApiKey] = useState(null);

    useEffect(() => {
        if (integrator) {
            setFormData({
                name: integrator.name || "",
                code: integrator.code || "",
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

    return (
        <Box sx={{ width: "100%", maxWidth: 500 }}>
            <Typography variant="h5">Edit Integrator</Typography>

            {updateError && (
                <Typography variant="subtitle2" sx={{ color: "#C00" }} mt={1}>
                    {updateError.data?.message}
                </Typography>
            )}

            {newApiKey && (
                <Alert severity="warning" sx={{ mt: 2, mb: 3 }}>
                    <AlertTitle>New API Key Generated</AlertTitle>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        This key will only be shown once. Save it now!
                    </Typography>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                        }}
                    >
                        <TextField
                            fullWidth
                            variant="outlined"
                            size="small"
                            value={newApiKey}
                            InputProps={{
                                readOnly: true,
                                sx: { fontFamily: "monospace", bgcolor: "#fff" },
                            }}
                        />
                        <IconButton size="small" onClick={() => copyToClipboard(newApiKey)} sx={{ ml: 1 }}>
                            <ContentCopyOutlined fontSize="small" />
                        </IconButton>
                    </Box>
                </Alert>
            )}

            <Box py={2}>
                <Divider />
            </Box>

            <Box mb={2}>
                <Chip
                    label={integrator.active ? "Active" : "Inactive"}
                    color={integrator.active ? "success" : "error"}
                    size="small"
                    sx={{ mb: 2 }}
                />

                <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Created At:</strong> {new Date(integrator.createdAt).toLocaleString()}
                </Typography>

                {integrator.updatedAt && (
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        <strong>Last Updated:</strong> {new Date(integrator.updatedAt).toLocaleString()}
                    </Typography>
                )}
            </Box>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    handleFormSubmission();
                }}
            >
                <FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant="outlined">
                    <TextField
                        disabled={isUpdating}
                        id="name"
                        name="name"
                        size="medium"
                        value={formData.name}
                        onChange={handleChange}
                        fullWidth
                        label="Name"
                        variant="outlined"
                        required
                    />
                    <FormHelperText margin="dense" id="nameLabel">
                        Enter integrator name
                    </FormHelperText>
                </FormControl>

                <FormControl sx={{ marginTop: "0.5em", marginBottom: "1.5em" }} fullWidth variant="outlined">
                    <TextField
                        disabled={isUpdating}
                        id="code"
                        name="code"
                        type="text"
                        size="medium"
                        value={formData.code}
                        onChange={handleChange}
                        fullWidth
                        label="Code"
                        variant="outlined"
                        required
                    />
                    <FormHelperText margin="dense" id="codeLabel">
                        Integrator code
                    </FormHelperText>
                </FormControl>

                <Box sx={{ mt: 3, display: "flex", justifyContent: "space-between" }}>
                    <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<KeyOutlined />}
                        onClick={handleRegenerateApiKey}
                        disabled={isRegenerating || isUpdating}
                    >
                        {isRegenerating ? "Regenerating..." : "Regenerate API Key"}
                    </Button>

                    <Box sx={{ display: "flex", gap: 2 }}>
                        <Button
                            variant="outlined"
                            color="secondary"
                            onClick={onClose}
                            disabled={isUpdating || isRegenerating}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isUpdating || isRegenerating}>
                            {isUpdating ? "Saving..." : "Save Changes"}
                        </Button>
                    </Box>
                </Box>

                {(isUpdating || isRegenerating) && <LinearProgress sx={{ width: "100%", height: "5px", mt: 2 }} />}
            </form>
        </Box>
    );
}
