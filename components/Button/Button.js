import React from 'react'
import { Button as MUIButton, Typography } from '@mui/material';

export default function Button({ children, onClick, disabled = false, size }) {
    return (
        <MUIButton
            size={size}
            onClick={onClick}
            disabled={disabled}
            variant='contained'
            sx={{
                color: "#fcefef",
                backgroundColor: "#7C0000",
                borderRadius: 0, "&:hover": { backgroundColor: "#5f0606" }
            }}>
            <Typography variant="button">{children}</Typography>
        </MUIButton>
    )
};