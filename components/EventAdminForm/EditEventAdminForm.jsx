import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, FormHelperText, Typography, LinearProgress, Divider } from '@mui/material';
import Button from "../Button/Button";
import { defaultConfig } from '../../config/default';
import NotificationManager from '../../lib/NotificationManager';
import { useRouter } from "next/router";
import AuthenticationManager from '../../lib/AuthenticationManager';

export default function EditEventAdminForm({ cb = () => { }, user }) {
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
	};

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
				role: "event_admin"
			})
		})
			.then(res => res.json())
			.then(res => {
				if (res.success) {
					NotificationManager.notify({ message: "Event admin updated successfully.", type: "success" });
					router.reload();
				}
				else if (!res.success) {
					setIsLoading(false);
					setErrorMessage(res.message)
					NotificationManager.notify({ message: res.message, type: "error" })
				} else {
					setIsLoading(false);
					setErrorMessage("Unknown error occurred")
					NotificationManager.notify({ message: "Unknown error occurred", type: "error" })
				};
			}
			).catch(err => {
				console.log(err);
				setIsLoading(false);
				NotificationManager.notify({ message: "Internal Server Error", type: "error" })
			})
	}

	return (
		<Box component="form" onSubmit={handleFormSubmission}>
			<Typography variant='h5'>Edit Event Admin</Typography>
			{
				errorMessage !== "" &&
				<Typography variant="subtitle2" sx={{ color: "#C00" }} component="div">
					{errorMessage}
				</Typography>
			}
			<Box sx={{py:2}}>
				<Divider />
			</Box>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="name" name="full_name" size="medium" onChange={handleChange} value={formData.full_name} fullWidth label="Name" variant="outlined" />
				<FormHelperText margin="dense" id="nameLabel">Enter name</FormHelperText>
			</FormControl>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "1.5em" }} fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="email" name="email" type="email" size="medium" onChange={handleChange} value={formData.email} fullWidth label="Email" variant="outlined" />
				<FormHelperText margin="dense" id="emailLabel">Enter email</FormHelperText>
			</FormControl>
			<Button disabled={isLoading} onClick={handleFormSubmission}>
				Update Event Admin
			</Button>
			{
				isLoading &&
				<LinearProgress sx={{ width: "115.5px", height: "5px" }} />
			}
		</Box>
	);
};