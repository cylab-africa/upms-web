import { useState } from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, FormHelperText, Typography, LinearProgress, Divider } from '@mui/material';
import Button from "../Button/Button";
import { defaultConfig } from '../../config/default';
import NotificationManager from '../../lib/NotificationManager';
import { useRouter } from "next/router"
import AuthenticationManager from '../../lib/AuthenticationManager';

export default function AddParticipantForm(cb=() => {}) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [formData, setFormData] = useState({
		name: "",
		UIN: "",
		andrewID: "",
	});
	const [errorMessage, setErrorMessage] = useState("");
	const handleChange = (evt) => {
		setFormData({
			...formData,
			[evt.target.name]: evt.target.value
		});
	}
	console.log(JSON.stringify({formData}));
	const handleFormSubmission = () => {
		setIsLoading(true);
		fetch(defaultConfig.mainApi + "/links/", {
			method: "POST",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			headers: {
				'Accept': 'application/json',
				'Content-Type': 'application/json',
				"auth-token": AuthenticationManager.getUserToken()
			},
			body: JSON.stringify({
				...formData,
			})
		})
			.then(res => res.json())
			.then(res => {
				console.log("RESULT", res)
				if(res.success){
					router.reload();
					NotificationManager.notify({ message: res.message, type: "success" })
				}
				else if (!res.success) {
					setIsLoading(false);
					setErrorMessage(res.message)
					NotificationManager.notify({ message: res.message, type: "error" })
				} else {
					setIsLoading(false);
					setErrorMessage("Unknown error occurred")
					NotificationManager.notify({ message: "Unknown error occurred", type: "error" })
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
			<Typography variant='h5'>Add Participant</Typography>
			{errorMessage !== "" &&
				<Typography variant="subtitle2" sx={{ color: "#C00" }}mt={1}>
					{errorMessage}
				</Typography>
			}
			<Box py={2}>
				<Divider/>
			</Box>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="name" name="name" size="medium" onChange={handleChange} fullWidth label="Name" variant="outlined" />
				<FormHelperText margin="dense" id="nameLabel">Enter name</FormHelperText>
			</FormControl>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="andrewID" name="andrewID" type="text" size="medium" onChange={handleChange} fullWidth label="Andrew ID" variant="outlined" />
				<FormHelperText margin="dense" id="andrewIDLabel">Enter andrewID</FormHelperText>
			</FormControl>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "1.5em" }} fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="UIN" name="UIN" type="text" size="medium" onChange={handleChange} fullWidth label="UIN" variant="outlined" />
				<FormHelperText margin="dense" id="UINLabel">Enter UIN</FormHelperText>
			</FormControl>
			<Button disabled={isLoading} onClick={handleFormSubmission}>
				Add Participant
			</Button>
			{isLoading &&
				<LinearProgress sx={{ width: "161.5px", height: "5px" }} />
			}
		</Box>
	);
}
