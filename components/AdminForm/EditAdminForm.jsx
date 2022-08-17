import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, FormHelperText, Typography, LinearProgress } from '@mui/material';
import Button from "../Button/Button";
import { defaultConfig } from '../../config/default';
import NotificationManager from '../../lib/NotificationManager';
import { useRouter } from "next/router"
import AuthenticationManager from '../../lib/AuthenticationManager';

export default function EditAdminForm({ cb = () => { }, user }) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [valid, setValid] = useState(false);
	const [formData, setformData] = useState({
		full_name: user.full_name,
		email: user.email,
	});
	const [errorMessage, setErrorMessage] = useState("");
	const handleChange = (evt) => {
		setformData({
			...formData,
			[evt.target.name]: evt.target.value
		});
	}
	const handleFormSubmission = () => {
		setIsLoading(true);
		fetch(defaultConfig.mainApi + "/users/" + user._id, {
			method: "PATCH",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			headers: {
				'Accept': 'application/json',
				'Content-Type': 'application/json',
				"auth-token": AuthenticationManager.getUserToken()
			},
			body: JSON.stringify({
				...formData,
				role: "admin"
			})
		})
			.then(res => res.json())
			.then(res => {
				if (res.success) {
					router.reload();
					NotificationManager.notify({ message: "Admin updated successfully.", type: "success" })
				}
				else if (!res.success) {
					setIsLoading(false);
					setErrorMessage(res.message)
					NotificationManager.notify({ message: res.message, type: "error" })
				} else {
					setIsLoading(false);
					setErrorMessage("Unkown error occurred")
					NotificationManager.notify({ message: "Unkown error occurred", type: "error" })
				}

			}
			).catch(err => {
				console.log(err);
				setIsLoading(false);
				NotificationManager.notify({ message: "Internal Server Error", type: "error" })
			})
	}

	useEffect(() => {
		if (!user && !user.name && !user.email && !user._id) {
			setValid(false);
		}
		setValid(true);

	}, []);

	return (
		<Box
			component="form" onSubmit={handleFormSubmission}
		>
			{valid ?
				<>
					<Typography variant='h5'>Edit Admin</Typography>
					{errorMessage !== "" &&
						<Typography variant="subtitle2" sx={{ color: "#C00" }} component="div">
							{errorMessage}
						</Typography>
					}
					<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant='outlined'>
						<TextField disabled={isLoading} id="name" name="full_name" size="small" onChange={handleChange} value={formData.full_name} fullWidth label="Name" variant="outlined" />
						<FormHelperText margin="dense" id="nameLabel">Enter name</FormHelperText>
					</FormControl>
					<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant='outlined'>
						<TextField disabled={isLoading} id="email" name="email" type="email" size="small" onChange={handleChange} value={formData.email} fullWidth label="Email" variant="outlined" />
						<FormHelperText margin="dense" id="emailLabel">Enter email</FormHelperText>
					</FormControl>
					<Button disabled={isLoading} onClick={handleFormSubmission}>
						Update Admin
					</Button>
					{isLoading &&
						<LinearProgress sx={{ width: "115.5px", height: "5px" }} />
					}
				</>
				:
				<Typography> User not specified</Typography>
			}
		</Box>
	);
}
