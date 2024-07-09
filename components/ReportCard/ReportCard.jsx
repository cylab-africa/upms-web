import * as React from 'react';
import { Card, CardContent, CardActionArea, Typography, Skeleton, Box } from '@mui/material';
import NumbersIcon from '@mui/icons-material/Numbers';
import styles from "./Report.module.scss";


export default function ReportCard({ number, text, Icon = <NumbersIcon />, minWidth, height }) {
	return (
		<Card raised className={styles.Card} sx={{ width: { xs: '50%', md: 180 }, height: height }}>
			<CardActionArea>
				<CardContent sx={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
					<Box sx={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 60 }}>
						<Typography variant="subtitle2">
							{text}
						</Typography>
						{
							number !== "" ?
								<Typography sx={{ fontSize:  { xs: '1.2rem', md: '1.5rem', lg:'1.8rem' }}} color="text.secondary" gutterBottom>
									{number}
								</Typography>
								: <Skeleton />
						}
					</Box>
					<Box sx={{ width: {xs: 30, lg: 40 }, height:  { xs: 30, lg: 45 }, "& svg": { width: "100%", height: "100%" } }}>
						{Icon}
					</Box>
				</CardContent>
			</CardActionArea>
		</Card>
	);
};