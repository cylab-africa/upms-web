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
        color: variant === "contained" ? "#fcefef" : "#009246",
        backgroundColor: variant === "contained" ? "#009246" : "#FCEFEF",
        "&:hover": { backgroundColor: "#33a76b" },
      }}
    />
  );
}
