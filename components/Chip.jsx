import React from 'react'
import { Chip as MUIChip, Typography } from '@mui/material';

export default function Chip({ label, onClick, disabled = false, variant }) {
	return (
		<MUIChip onClick={onClick} label={label} disabled={disabled} variant={variant} sx={{ color: variant === "contained" ? "#fcefef" : "#7C0000", backgroundColor: variant === "contained" ? "#7C0000" : "#FCEFEF", "&:hover": { backgroundColor: "#5f0606" } }} />
	)
};