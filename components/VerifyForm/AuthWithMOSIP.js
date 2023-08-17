import { Box, Typography } from '@mui/material';
import styles from "./VerifyForm.module.scss";
import { useEffect, useState } from "react";
import { CircularProgress } from "@mui/material"
import { CheckCircle as CheckCircleIcon, Cancel as CancelIcon } from '@mui/icons-material';
const BACKEND_URL = process.env.BACKEND_SERVER_URL ?? "http://127.0.0.1:5000/";

export default function AuthWithMOSIP({ bypass, transactionId, userId, bioData, cb = () => { } }) {
	const [status, setStatus] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [isLoading, setIsLoading] = useState(true);
	const uid = userId;
	const controller = new AbortController();
	setTimeout(() => controller.abort(), bypass ? 10000 : 300000);

	useEffect(() => {
		const data = {
			uid,
			transactionId,
			data: bioData.biometrics
		}
		try {
			if (!bypass) {
				if (!bioData) {
					setErrorMessage("Biometrics not received")
					throw new Error('Biometric not received');
				}
			}
			fetch(`${BACKEND_URL}api/v1/auth/biometric`,
				{
					method: "POST",
					body: JSON.stringify(data),
					headers: {
						'Content-Type': 'application/json'
					},
					signal: controller.signal
				})
				.then(res => res.json())
				.then(res => {
					if (res.status) {
						setStatus(res.mosip_response.response.authStatus)
					}
					if (bypass) {
						setStatus(true)
					}
					setIsLoading(false);
				})
				.catch(err => {
					console.log(err);
					if (bypass) {
						setStatus(true);
						setIsLoading(false);
						return false;
					}
					setStatus(false);
					setIsLoading(false);
					return false;
				});
		} catch (err) {
			console.log(err);
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	return (
		<Box >
			<Box className={styles.form} >
				<Typography color={"error"}>{errorMessage}</Typography>
				{isLoading &&
					<Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }} >
						<CircularProgress sx={{ m: 3, width: 200, height: 200 }} />
					</Box>
				}
				{!isLoading && status &&
					<Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
						<CheckCircleIcon sx={{ color: "#007c04", m: 3, width: 200, height: 200 }} />
						<Typography variant='subtitle1'>Verification Successful</Typography>
					</Box>
				}
				{!isLoading && !status &&
					<Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
						<CancelIcon sx={{ color: "#7C0000", m: 3, width: 200, height: 200 }} />
						<Typography variant='subtitle1'>Verification failed</Typography>
					</Box>
				}
			</Box>
		</Box>
	)
}
