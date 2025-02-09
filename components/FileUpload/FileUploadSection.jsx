// components/FileUpload/FileUploadSection.js
import {
    Box,
    Button,
    Divider,
    IconButton,
    Paper,
    Tooltip,
    Typography,
} from "@mui/material";
import { HelpCircle, Upload } from "lucide-react";

const FileUploadSection = ({
    field,
    label,
    helperText,
    value,
    onChange,
    error,
    hasHeader,
}) => (
    <Box>
        {hasHeader && (
            <Box>
                <Typography variant="h5">{label}</Typography>
                <Box py={2}>
                    <Divider />
                </Box>
            </Box>
        )}
        <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            <Typography variant="subtitle2">{label}</Typography>
            <Tooltip title={helperText}>
                <IconButton>
                    <HelpCircle size={16}/>
                </IconButton>
            </Tooltip>
        </Box>

        <Paper
            elevation={0}
            sx={{
                p: 2,
                mb: 2,
                border: "1px dashed #aaa",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                backgroundColor: "#fafafa",
                borderRadius: "8px",
            }}
        >
            <Typography variant="body2" color="textSecondary">
                Drag & drop a file here, or
            </Typography>
            <input
                type="file"
                accept=".csv,.xlsx"
                onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                        onChange(field, file);
                    }
                }}
                id={`${field}-upload`}
                style={{ display: "none" }}
            />
            <label htmlFor={`${field}-upload`}>
                <Button
                    variant="outlined"
                    color="primary"
                    component="span"
                    sx={{ mt: 1 }}
                >
                    <Upload style={{ marginRight: 8 }} /> Choose File
                </Button>
            </label>
            {value && (
                <Typography
                    variant="body2"
                    color="textSecondary"
                    sx={{ mt: 1 }}
                >
                    Selected file: <strong>{value.name}</strong>
                </Typography>
            )}
            {error && (
                <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {error}
                </Typography>
            )}
        </Paper>
    </Box>
);

export default FileUploadSection;
