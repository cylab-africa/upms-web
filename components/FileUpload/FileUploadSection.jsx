import { Upload } from "@mui/icons-material";
import { Box, Button, Paper, Typography } from "@mui/material";
import React from "react";

const FileUploadSection = ({ field, label, value, onChange, error }) => {
    return (
        <Box sx={{ mb: 3 }}>
            <Paper
                elevation={0}
                sx={{
                    p: 2,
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
                    accept=".csv,.xlsx,.xls"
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
                    <Button variant="outlined" color="primary" component="span" startIcon={<Upload />} sx={{ mt: 1 }}>
                        Choose File
                    </Button>
                </label>
                {value && (
                    <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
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
};

export default FileUploadSection;
