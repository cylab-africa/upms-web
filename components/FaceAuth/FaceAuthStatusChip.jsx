import { Chip } from "@mui/material";
import { alpha } from "@mui/material/styles";

export default function FaceAuthStatusChip({ isEnrolled }) {
    if (isEnrolled) {
        return (
            <Chip
                label="Enrolled"
                size="small"
                sx={{
                    minWidth: 80,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    height: 28,
                    "& .MuiChip-label": { px: 2 },
                    backgroundColor: (theme) => alpha(theme.palette.success.main, 0.15),
                    color: "success.dark",
                    border: "1.5px solid",
                    borderColor: "success.main",
                }}
            />
        );
    }

    return (
        <Chip
            label="Not Enrolled"
            size="small"
            sx={{
                minWidth: 80,
                fontWeight: 600,
                fontSize: "0.75rem",
                height: 28,
                "& .MuiChip-label": { px: 2 },
                backgroundColor: (theme) => alpha(theme.palette.grey[500], 0.15),
                color: "text.secondary",
                border: "1.5px solid",
                borderColor: "grey.400",
            }}
        />
    );
}
