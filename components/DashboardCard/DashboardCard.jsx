import * as React from 'react';
import { Card, CardContent, CardActionArea, Typography, Button, Box } from '@mui/material';
import NumbersIcon from '@mui/icons-material/Numbers';
import styles from "./Dashboard.module.scss"
import { useRouter } from 'next/router';

export default function DashboardCard({ number, text, Icon = <NumbersIcon />, link="#" }) {
	const router = useRouter();

	const openLink = () => {
		router.push(link);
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
