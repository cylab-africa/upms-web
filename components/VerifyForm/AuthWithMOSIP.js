import { Typography, Box } from '@mui/material';
import Image from 'next/image';
import Button from '../Button/Button';
import styles from "./VerifyForm.module.scss";
import { useEffect, useState } from "react";
import NotificationManager from '../../lib/NotificationManager';
import { defaultConfig } from '../../config/default';
import {CircularProgress } from "@mui/material"
import {CheckCircleIcon} from '@mui/icons-material';

export default function AuthWithMOSIP({ user, bioData, cb=() => {} }) {
	const [status, setStatus] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const device = defaultConfig.device;
	useEffect(() => {
		const options = {
			"env": "Staging",
			"purpose": "Auth",
			"specVersion": "0.9.5",
			"timeout": "3000",
			"captureTime": new Date().toISOString(),
			"domainUri": "https://example.com",
			"transactionId": "12345671522",
			"bio": [
				{
					"type": "Finger",
					"count": "1",
					"bioSubType": ["UNKNOWN"],
					"requestedScore": "10",
					"deviceId": "2",
					"deviceSubId": "1",
					"previousHash": ""
				}
			],
			"customOpts": [
				{
					"name": "name1",
					"value": "value1"
				}
			],
			"individualId": user.andrewID,
			"andrewID": user.andrewID,
			"individualType": "VID",
			"thumbprint": bioData[0].data,
			"hash": bioData[0].hash,
			"requestedScore": "10",
			...device,
		}
		fetch(defaultConfig.mainApi + "/auth",
			{
				method: "POST",
				body: JSON.stringify(options),
				headers: {
					'Content-Type': 'application/json'
				}
			})
			.then(res => res.json())
			.then(res => {
				console.log({ res })
				cb({ options, ...res });
				return true;
			})
			.catch(err => {
				console.log(err);
				setStatus(true);
				setIsLoading(false);
				const message = err.message;
				NotificationManager.notify({ message, type: "error" });
				return false;
			});

	})

	return (
		<Box >
			<Box className={styles.form} >
				{!isLoading &&
					<Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }} >
						<CheckCircleIcon sx={{ width: 200, height: 200 }} />
					</Box>
				}
				{isLoading && status &&
					<Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
						<Image src="/img/thumb.gif" className={styles.Image} width={300} height={200} alt="fingerprint" />
						<CircularProgress sx={{mt: 3}}/>
					</Box>
				}
				{isLoading && !status &&
					<Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
						<Image src="/img/thumb.gif" className={styles.Image} width={300} height={200} alt="fingerprint" />
						<CircularProgress sx={{ mt: 3 }} />
					</Box>
				}
			</Box>
		</Box>
	)
}
