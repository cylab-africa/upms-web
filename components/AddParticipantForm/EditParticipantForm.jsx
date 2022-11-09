import { useState } from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, FormHelperText, Typography, LinearProgress } from '@mui/material';
import Button from "../Button/Button";
import { defaultConfig } from '../../config/default';
import NotificationManager from '../../lib/NotificationManager';
import { useRouter } from "next/router"
import AuthenticationManager from '../../lib/AuthenticationManager';

export default function EditParticipantForm({ participant }) {
	console.log(participant)
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [formData, setformData] = useState({
		name: participant.name,
		VID: participant.VID,
		andrewID: participant.andrewID,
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
		fetch(defaultConfig.mainApi + "/persons/" + participant._id, {
			method: "PATCH",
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
				if (res.success) {
					router.reload();
					NotificationManager.notify({ message: "Participant updated successfully.", type: "success" })
				}
				else if (!res.success) {
					setErrorMessage(res.message)
					NotificationManager.notify({ message: res.message, type: "error" })
				} else {
					setErrorMessage("Unkown error occurred")
					NotificationManager.notify({ message: "Unkown error occurred", type: "error" })
				}
			}).catch(err => {
				console.log(err);
				NotificationManager.notify({ message: "Internal Server Error", type: "error" })
			}).finally(e => {
				setIsLoading(false);
			})
	}
	return (
		<Box
			component="form" onSubmit={handleFormSubmission}
		>
			<Typography variant='h5'>Add Participant</Typography>
			{errorMessage !== "" &&
				<Typography variant="subtitle2" sx={{ color: "#C00" }} component="div">
					{errorMessage}
				</Typography>
			}
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="name" name="name" size="small" onChange={handleChange} value={formData.name} fullWidth label="Name" variant="outlined" />
				<FormHelperText margin="dense" id="nameLabel">Enter name</FormHelperText>
			</FormControl>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="andrewID" name="andrewID" type="text" size="small" onChange={handleChange} value={formData.andrewID} fullWidth label="andrewID" variant="outlined" />
				<FormHelperText margin="dense" id="andrewIDLabel">Enter andrewID</FormHelperText>
			</FormControl>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="VID" name="VID" type="text" size="small" onChange={handleChange} value={formData.VID} fullWidth label="VID" variant="outlined" />
				<FormHelperText margin="dense" id="VIDLabel">Enter VID</FormHelperText>
			</FormControl>
			<Button disabled={isLoading} onClick={handleFormSubmission}>
				Edit Participant
			</Button>
			{isLoading &&
				<LinearProgress sx={{ width: "161.5px", height: "5px" }} />
			}
		</Box>
	);
}
