import { Box, CircularProgress, Typography } from "@mui/material";

export default function ReloadPageView() {
	return (
		<Box
			sx={{
				width: "100%",
				height: "80vh",
				display: "flex",
				flexDirection: "column",
				justifyContent: "center",
				alignItems: "center",
				gap: 2,
			}}
		>
			<CircularProgress size={60} thickness={4} />
			<Typography variant="body1" color="text.secondary">
				Loading...
			</Typography>
		</Box>
	);
}
