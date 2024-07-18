import { useState } from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, FormHelperText, Typography, LinearProgress, Divider } from '@mui/material';
import Button from "../Button/Button";
import { defaultConfig } from '../../config/default';
import NotificationManager from '../../lib/NotificationManager';
import { useRouter } from "next/router"
import AuthenticationManager from '../../lib/AuthenticationManager';

export default function AddAttendeeForm({ event_id }) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [formData, setformData] = useState({ 
        andrewID: ""
    });
	const [errorMessage, setErrorMessage] = useState("");
	const handleChange = (evt) => {
		setformData({
			...formData,
			[evt.target.name]: evt.target.value
		});
	}

	console.log(event_id)
	const handleFormSubmission = () => {
		setIsLoading(true);
		fetch(defaultConfig.mainApi + "/events/" + event_id, {
			method: "POST",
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
				if(res.success){
					NotificationManager.notify({ message: "Attendee added successfully.", type: "success" })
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
			<Typography variant='h5'>Add Attendee</Typography>
			{errorMessage !== "" &&
				<Typography variant="subtitle2" sx={{ color: "#C00" }} component="div">
					{errorMessage}
				</Typography>
			}
			<Box sx={{px:2}}>
				<Divider/>
			</Box>
			<FormControl sx={{ marginTop: "1.5em", marginBottom: "1.5em" }} fullWidth variant='outlined'>
				<TextField required disabled={isLoading} id="andrewID" name="andrewID" size="small" onChange={handleChange} fullWidth label="Andrew ID" variant="outlined" />
				<FormHelperText margin="dense" id="nameLabel">Enter Andrew ID</FormHelperText>
			</FormControl>
			<Button disabled={isLoading} onClick={handleFormSubmission}>
				Add Attendee
			</Button>
			{isLoading &&
				<LinearProgress sx={{ width: "145px", height: "5px" }} />
			}
		</Box>
	);
};