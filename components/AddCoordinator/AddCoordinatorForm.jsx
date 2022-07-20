import { useState } from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, FormHelperText, Typography } from '@mui/material';
import styles from "./Index.module.scss";
import Button from "../Button/Button";
import { defaultConfig } from '../../config/default';
import NotificationManager from '../../lib/NotificationManager';

export default function AddCoordinatorForm() {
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
		fetch(defaultConfig.mainApi + "/users/", {
			method: "POST",
			headers: {
				'Accept': 'application/json',
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				...formData,
				role: "coordinator"
			})
		})
			.then(async res => res.json())
			.then(res => {
				if (!res.success) {
					setErrorMessage(res.message)
					NotificationManager.notify({ message: res.message, type: "error" })
				} else {
					NotificationManager.notify({ message: "Coordinator added successfully.", type: "success" })
				}
			}
			).catch(err => {
				console.log(err);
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
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="name" name="full_name" size="small" onChange={handleChange} fullWidth label="Name" variant="outlined" />
				<FormHelperText margin="dense" id="nameLabel">Enter name</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="email" name="email" type="email" size="small" onChange={handleChange} fullWidth label="Email" variant="outlined" />
				<FormHelperText margin="dense" id="emailLabel">Enter email</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="password" name="password" size="small" type="password" onChange={handleChange} fullWidth label="Password" variant="outlined" />
				<FormHelperText margin="dense" id="passwordLabel">Enter password</FormHelperText>
			</FormControl>
			<Button onClick={handleFormSubmission}>
				Add Coordinator
			</Button>
		</Box>
	);
}
