import { Typography, Box } from '@mui/material';
import Image from 'next/image';
import Button from '../Button/Button';
import styles from "./VerifyForm.module.scss";
import { useEffect, useState } from "react";
import NotificationManager from '../../lib/NotificationManager';
import { defaultConfig } from '../../config/default';
import {CircularProgress } from "@mui/material"
import { CheckCircle as CheckCircleIcon, Circle as CancelIcon } from '@mui/icons-material';
import AuthenticationManager from '../../lib/AuthenticationManager';

export default function AuthWithMOSIP({ user, bioData, cb=() => {} }) {
	const [status, setStatus] = useState(true);
	const [isLoading, setIsLoading] = useState(true);
	const device = defaultConfig.device;
	useEffect(() => {
		const device_options = bioData.options;
		const options = {
			"env": "Staging",
			"purpose": "Auth",
			"specVersion": "0.9.5",
			"timeout": "3000",
			"captureTime": new Date().toISOString(),
			"domainUri": "https://example.com",
			"transactionId": "12345671522",
			"individualId": user.andrewID,
			"andrewID": user.andrewID,
			"individualType": "VID",
			"thumbprint": bioData.biometrics[0].data,
			"hash": bioData.biometrics[0].hash,
			"requestedScore": "10",
			...device,
			...device_options,
		}
		fetch(defaultConfig.mainApi + "/mosip/auth",
			{
				method: "POST",
				body: JSON.stringify(options),
				headers: {
					'Content-Type': 'application/json',
					"auth-token": AuthenticationManager.getUserToken()
				}
			})
			.then(res => res.json())
			.then(res => {
				//setStatus(res.status ?? res.success ?? res.data.success ?? res.data.status);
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
						<CircularProgress sx={{ m: 3, width: 200, height: 200 }} />
					</Box>
				}
				{isLoading && status &&
					<Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
						<CheckCircleIcon sx={{ color: "#007c04", m: 3, width: 200, height: 200 }}/>
					</Box>
				}
				{isLoading && !status &&
					<Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
						<CancelIcon sx={{ color: "#7C0000", m: 3, width: 200, height: 200 }} />
					</Box>
				}
			</Box>
		</Box>
	)
}
