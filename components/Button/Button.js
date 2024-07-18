import React from "react";
import { Button as MUIButton, Typography } from "@mui/material";

export default function Button({
  children,
  variant,
  onClick,
  startIcon, fullWidth,
  disabled = false,
  size,
}) {
  return (
    <MUIButton
      size={size}
      startIcon={startIcon ? startIcon : <></>}
      onClick={onClick} fullWidth = {fullWidth}
      disabled={disabled}
      variant={variant ? variant : "contained"}
      sx={{
        // backgroundColor: variant ? '#f5f5f5' : "#009647",
        color: variant ? "#009647" : "#fcefef",
        // borderRadius: 0,
        "&:hover": { backgroundColor: variant && "#007B33", color: "#fcefef" },
      }}
    >
      <Typography variant="button" sx={{fontSize:{xs:'0.8rem', md:'1rem'}}}>{children}</Typography>
    </MUIButton>
  );
}
