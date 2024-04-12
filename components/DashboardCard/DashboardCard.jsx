import * as React from 'react';
import { Card, CardContent, CardActionArea, Typography, Skeleton, Box } from '@mui/material';
import NumbersIcon from '@mui/icons-material/Numbers';
import styles from "./Dashboard.module.scss"
import { useRouter } from 'next/router';

export default function DashboardCard({ number, text, Icon = <NumbersIcon />, link = "#" }) {
	const router = useRouter();

	const openLink = () => {
		router.push(link);
	}; 

	return (
		<Card raised className={styles.Card} sx={{ width: 180, minHeight: 100 }}>
			<CardActionArea onClick={openLink}>
				<CardContent sx={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
					<Box sx={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 80 }}>
						{
							number !== "" ?
								<Typography sx={{ fontSize: "2.2em" }} color="text.secondary" gutterBottom>
									{number}
								</Typography>
								: <Skeleton />
						}
						<Typography variant="subtitle2">
							{text}
						</Typography>
					</Box>
					<Box sx={{ width: 50, height: 65, "& svg": { width: "100%", height: "100%" } }}>
						{Icon}
					</Box>
				</CardContent>
			</CardActionArea>
		</Card>
	);
};