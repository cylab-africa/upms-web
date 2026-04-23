import { Box, Button } from "@mui/material";
import { Replay, Check } from "@mui/icons-material";

export default function CapturePreview({ imageSrc, onRetake, onConfirm, isLoading }) {
    return (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            <Box
                sx={{
                    width: 640,
                    height: 480,
                    maxWidth: "100%",
                    borderRadius: 2,
                    overflow: "hidden",
                    border: "2px solid",
                    borderColor: "success.main",
                }}
            >
                <img
                    src={imageSrc}
                    alt="Captured face"
                    style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                    }}
                />
            </Box>

            <Box sx={{ display: "flex", gap: 2 }}>
                <Button
                    variant="outlined"
                    startIcon={<Replay />}
                    onClick={onRetake}
                    disabled={isLoading}
                    sx={{ minWidth: 120, textTransform: "none" }}
                >
                    Retake
                </Button>
                <Button
                    variant="contained"
                    startIcon={<Check />}
                    onClick={onConfirm}
                    disabled={isLoading}
                    sx={{ minWidth: 120, textTransform: "none" }}
                >
                    {isLoading ? "Submitting..." : "Confirm"}
                </Button>
            </Box>
        </Box>
    );
}
