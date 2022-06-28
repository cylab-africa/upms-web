import * as React from 'react';
import { Card, CardContent, CardActionArea, Typography, Button, Box } from '@mui/material';
import NumbersIcon from '@mui/icons-material/Numbers';
import styles from "./Dashboard.module.scss"

export default function DashboardCard({ number, text, Icon = <NumbersIcon />, link="#" }) {
	const openLink = () => {

	}
	return (
		<Card raised className={styles.Card} sx={{ minWidth: 200 }}>
			<CardActionArea onClick={openLink}>
			<CardContent>
				<Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
					{number}
				</Typography>
					{Icon}
				<Typography variant="body2">
					{text}
				</Typography>
			</CardContent>
			</CardActionArea>
		</Card>
	);
}
