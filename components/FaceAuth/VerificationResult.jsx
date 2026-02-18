import { Box, Button, Typography } from "@mui/material";
import { CheckCircle, Cancel, Replay } from "@mui/icons-material";

export default function VerificationResult({ similarityScore, isMatch, onRetry, onClose }) {
    const scorePercent = Math.round(similarityScore * 100);

    return (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, py: 2 }}>
            {/* Result Icon */}
            <Box
                sx={{
                    width: 100,
                    height: 100,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: isMatch ? "success.light" : "error.light",
                }}
            >
                {isMatch ? (
                    <CheckCircle sx={{ fontSize: 60, color: "success.main" }} />
                ) : (
                    <Cancel sx={{ fontSize: 60, color: "error.main" }} />
                )}
            </Box>

            {/* Score */}
            <Box sx={{ textAlign: "center" }}>
                <Typography variant="h3" fontWeight={700} color={isMatch ? "success.main" : "error.main"}>
                    {scorePercent}%
                </Typography>
                <Typography variant="h6" fontWeight={600} color="text.primary" sx={{ mt: 1 }}>
                    {isMatch ? "Identity Verified" : "Verification Failed"}
                </Typography>
            </Box>

            {/* Actions */}
            <Box sx={{ display: "flex", gap: 2 }}>
                {!isMatch && (
                    <Button
                        variant="outlined"
                        startIcon={<Replay />}
                        onClick={onRetry}
                        sx={{ minWidth: 120, textTransform: "none" }}
                    >
                        Try Again
                    </Button>
                )}
                <Button variant="contained" onClick={onClose} sx={{ minWidth: 120, textTransform: "none" }}>
                    {isMatch ? "Done" : "Close"}
                </Button>
            </Box>
        </Box>
    );
}
