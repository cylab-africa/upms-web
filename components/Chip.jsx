import React from "react";
import { Chip as MUIChip, Typography } from "@mui/material";

export default function Chip({ label, onClick, disabled = false, variant }) {
  return (
    <MUIChip
      onClick={onClick}
      label={label}
      disabled={disabled}
      variant={variant}
      sx={{
        color: variant === "contained" ? "#fcefef" : "#009647",
        backgroundColor: variant === "contained" ? "#009647" : "#FCEFEF",
        "&:hover": { backgroundColor: "#33a76b" },
      }}
    />
  );
}
