import { useState } from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, FormHelperText, Typography, LinearProgress, Divider } from '@mui/material';
import Button from "../Button/Button";
import { defaultConfig } from '../../config/default';
import NotificationManager from '../../lib/NotificationManager';
import { useRouter } from "next/router"
import AuthenticationManager from '../../lib/AuthenticationManager';

export default function EditParticipantVIDForm({ participant }) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [formData, setFormData] = useState({
		VID: participant.VID_end
	});
	const [errorMessage, setErrorMessage] = useState("");
	const handleChange = (evt) => {
		setFormData({
			...formData,
			[evt.target.name]: evt.target.value
		});
	}
	const handleFormSubmission = () => {
		setIsLoading(true);
		fetch(defaultConfig.mainApi + "/persons/edit-vid/" + participant._id, {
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
			<Typography variant='h5'>Edit Participant VID</Typography>
			{errorMessage !== "" &&
				<Typography variant="subtitle2" sx={{ color: "#C00" }} component="div">
					{errorMessage}
				</Typography>
			}
			<Box sx={{px:2}}>
				<Divider/>
			</Box>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant='outlined'>
				<TextField disabled id="andrewID" name="andrewID" type="text" size="medium" onChange={handleChange} value={participant.andrewID} fullWidth label="andrewID" variant="outlined" />
				{/* <FormHelperText margin="dense" id="andrewIDLabel">Enter andrewID</FormHelperText> */}
			</FormControl>
			<FormControl sx={{ marginTop: "0.5em", marginBottom: "1.5em" }} fullWidth variant='outlined'>
				<TextField disabled={isLoading} id="VID" name="VID" type="text" size="medium" onChange={handleChange} value={formData.VID} fullWidth label="VID" variant="outlined" />
				<FormHelperText margin="dense" id="VIDLabel">Enter VID</FormHelperText>
			</FormControl>
			<Button disabled={isLoading} onClick={handleFormSubmission}>
				Edit VID
			</Button>
			{isLoading &&
				<LinearProgress sx={{ width: "116px", height: "5px" }} />
			}
		</Box>
	);
};