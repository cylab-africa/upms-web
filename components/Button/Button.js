import React from "react";
import { Button as MUIButton, Typography } from "@mui/material";

export default function Button({ children, onClick, disabled = false, size }) {
  return (
    <MUIButton
      size={size}
      onClick={onClick}
      disabled={disabled}
      variant="contained"
      sx={{
        color: "#fcefef",
        backgroundColor: "#009246",
        borderRadius: 0,
        "&:hover": { backgroundColor: "#007B33" },
      }}
    >
      <Typography variant="button">{children}</Typography>
    </MUIButton>
  );
}
