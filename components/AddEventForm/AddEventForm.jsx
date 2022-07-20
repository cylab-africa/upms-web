import { useState } from 'react';
import { Box, Switch, TextField, FormControl, FormGroup, FormControlLabel, FormHelperText, Input, Typography, Link } from '@mui/material';
import styles from "./Index.module.scss";
import Button from "../Button/Button";
import { defaultConfig } from '../../config/default';
import NotificationManager from '../../lib/NotificationManager';
import AuthenticationManager from '../../lib/AuthenticationManager';

export default function AddEventForm() {
	const [formData, setformData] = useState({
		name: "Test",
		description: "This is a test",
		set_date: new Date().toISOString().split("T")[0],
		expiry_date: ""
	});
	const [errorMessage, setErrorMessage] = useState("");
	const todayDate = new Date().toISOString().split("T")[0];
	const [duplicate, SetDuplicate] = useState(false);
	const [file, SetFile] = useState(null)

	const handleSelectedFile = (e) => {
		const FileSelected = e.target.files[0];
		console.log(FileSelected)
		SetFile(e.target.files[0])
	}
	const handleDuplicateChange = (e) => {
		SetDuplicate(e.target.checked)
	}
	const handleChange = (evt) => {
		setformData({
			...formData,
			[evt.target.name]: evt.target.value
		});
	}
	const handleFormSubmission = () => {
		const formInput = new FormData();
		formInput.append("name", formData.name);
		formInput.append("description", formData.description);
		formInput.append("duplicate", duplicate);
		formInput.append("set_date", formData.set_date);
		formInput.append("expiry_date", formData.expiry_date);
		formInput.append("doc", file);
		console.log(formInput);
		fetch(defaultConfig.mainApi + "/events/", {
			method: "POST",
			headers: {
				"auth-token": AuthenticationManager.getUserToken()
			},
			body: formInput
		})
			.then(async res => res.json())
			.then(res => {
				if (!res.success) {
					setErrorMessage(res.message)
					NotificationManager.notify({ message: res.message, type: "error" })
				} else {
					setformData({
						name: "",
						description: "",
						set_date: new Date().toISOString().split("T")[0],
						expiry_date: ""
					})
					SetDuplicate(false);
					NotificationManager.notify({ message: "Event added successfully.", type: "success" })
				}
			}
			).catch(err => {
				console.log(err);
				NotificationManager.notify({ message: "Internal Server Error. Try again later.", type: "error" })
			})
	}
	return (
		<Box
			component="form"
		>
			<Typography variant='h5'>Add Event</Typography>
			{errorMessage !== "" &&
				<Typography variant="subtitle2" sx={{ color: "#C00" }} component="div">
					{errorMessage}
				</Typography>
			}
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="name" size="small" fullWidth label="Name" variant="outlined" required name="name" value={formData.name} onChange={handleChange} />
				<FormHelperText margin="dense" id="nameLabel">Add a name</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField multiline size="small" minRows={2} maxRows={2} id="description" required name="description" value={formData.description} onChange={handleChange} fullWidth label="Description" variant="outlined" />
				<FormHelperText margin="dense" id="descriptionLabel">Add a description</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} variant='outlined'>
				<Box className={styles.DateTime}>
					<TextField inputProps={{ min: todayDate, type: "date" }} required className={styles.DateInput} id="set_date" name="set_date" value={formData.set_date} onChange={handleChange} size="small" variant="outlined" />
				</Box>
				<FormHelperText margin="dense" id="set_dateLabel">Add the start date for the event</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} variant='outlined'>
				<Box className={styles.DateTime}>
					<TextField className={styles.DateInput} inputProps={{ min: todayDate, type: "date" }} id="expiry_date" name="expiry_date" value={formData.expiry_date} onChange={handleChange} size="small" variant="outlined" />
				</Box>
				<FormHelperText margin="dense" id="expiry_dateLabel">Add the start date for the event</FormHelperText>
			</FormControl>
			<FormGroup className={styles.FormControl}>
				<FormControlLabel id="duplication" name="duplicate" control={<Switch defaultChecked checked={duplicate} onChange={handleDuplicateChange} />} label="Duplicate Auth" />
				<FormHelperText margin="dense" id="duplicationLabel">Allow duplicate authentication</FormHelperText>
			</FormGroup>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="file" fullWidth size="small" variant="outlined" inputProps={{ type: "file" }} required type="file" onChange={handleSelectedFile} />
				<FormHelperText margin="dense" id="fileLabel">Upload file containing participants <Link href="#">Sample File</Link></FormHelperText>
			</FormControl>
			<Button onClick={handleFormSubmission}>
				Add Event
			</Button>
		</Box>
	);
}
