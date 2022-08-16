import { useState } from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, FormHelperText, Typography, LinearProgress } from '@mui/material';
import Button from "../Button/Button";
import { defaultConfig } from '../../config/default';
import NotificationManager from '../../lib/NotificationManager';
import { useRouter } from "next/router";
import AuthenticationManager from '../../lib/AuthenticationManager';

export default function AddCoordinatorForm() {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [formData, setformData] = useState({
		full_name: "",
		email: "",
		password: ""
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
		fetch(defaultConfig.mainApi + "/users/", {
			method: "POST",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			headers: {
				'Accept': 'application/json',
				'Content-Type': 'application/json',
				"auth-token": AuthenticationManager.getUserToken()
			},
			body: JSON.stringify({
				...formData,
				role: "coordinator"
			})
		})
			.then(res => res.json())
			.then(res => {
				if (res.data.success) {
					router.reload();
					NotificationManager.notify({ message: "Coordatinator added successfully.", type: "success" })
				}
				else if (!res.success) {
					setErrorMessage(res.message)
					setIsLoading(false);
					NotificationManager.notify({ message: res.message, type: "error" })
				} else {
					setErrorMessage(res.message)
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
	return (
		<Box
			component="form" onSubmit={handleFormSubmission}
		>
			<Typography variant='h5'>Add Coordinator</Typography>
			{errorMessage !== "" &&
				<Typography variant="subtitle2" sx={{ color: "#C00" }} component="div">
					{errorMessage}
				</Typography>
			}
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}  fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="name" name="full_name" size="small" onChange={handleChange} fullWidth label="Name" variant="outlined" />
				<FormHelperText margin="dense" id="nameLabel">Enter name</FormHelperText>
			</FormControl>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}  fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="email" name="email" type="email" size="small" onChange={handleChange} fullWidth label="Email" variant="outlined" />
				<FormHelperText margin="dense" id="emailLabel">Enter email</FormHelperText>
			</FormControl>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}  fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="password" name="password" size="small" type="password" onChange={handleChange} fullWidth label="Password" variant="outlined" />
				<FormHelperText margin="dense" id="passwordLabel">Enter password</FormHelperText>
			</FormControl>
			<Button disabled={isLoading} onClick={handleFormSubmission}>
				Add Coordinator
			</Button>
			{isLoading &&
				<LinearProgress sx={{ width: "178px", height: "5px" }} />
			}
		</Box>
	);
}
