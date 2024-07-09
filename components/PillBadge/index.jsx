import * as React from 'react';
import NumbersIcon from '@mui/icons-material/Numbers';
import { Box, Chip, Typography } from '@mui/material';

export default function PillBadge({ number, text, Icon = <NumbersIcon /> }) {
  return (
    <Chip
        icon={Icon}
        label={
        <Box sx={{ display: "flex"}}>
            <Typography variant="p">{text}</Typography>
            <Typography variant="p" sx={{ fontWeight: "bold", marginLeft: 1.5 }}>
                {number}
            </Typography>
        </Box>
        }
        sx={{
        margin: 0.7,
        padding: 1,
        width:'140px',
        borderRadius: "20px",
        "& .MuiChip-icon": {
            marginLeft: 0,
            marginRight: -0.5,
        },
        }}
  />
);
}
