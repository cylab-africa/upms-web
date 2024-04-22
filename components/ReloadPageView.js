import React from "react";
import { Box, CircularProgress } from '@mui/material';

export default function ReloadPageView() {
	return (
		<Box sx={{ width: "100%", height: "80vh", display:"flex", justifyContent: "center", alignContent: "center", alignItems: "center" }}>
			<CircularProgress sx={{width: "200px", height: "200px"}}/>
		</Box>
	)
}