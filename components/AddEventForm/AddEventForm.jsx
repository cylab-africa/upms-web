import { useState } from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, FormGroup, FormControlLabel, FormHelperText, Input, Typography } from '@mui/material';
import styles from "./Index.module.scss";
import Button from "../Button/Button";
import Switch from '@mui/material/Switch';

export default function AddEventForm() {
	const [formData, setformData] = useState({});
	const handleFormSubmission = () => {

	}
	return (
		<Box
			component="form"
		>
			<Typography variant='h5'>Add Event</Typography>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="name" size="small" fullWidth label="Name" variant="outlined" />
				<FormHelperText margin="dense" id="name">Add a name</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField multiline size="small" minRows={2} maxRows={2} id="description" fullWidth label="Description" variant="outlined" />
				<FormHelperText margin="dense" id="description">Add a description</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} variant='outlined'>
				<Box className={styles.DateTime}>
					<TextField className={styles.DateInput} id="date" type="date" size="small" variant="outlined" />
					<TextField className={styles.Timenput} id="time" type="time" size="small" variant="outlined" />
				</Box>
				<FormHelperText margin="dense" id="file">Add the start date for the event</FormHelperText>
			</FormControl>
			<FormGroup className={styles.FormControl}>
				<FormControlLabel id="duplication" control={<Switch defaultChecked />} label="Duplicate Auth" />
				<FormHelperText margin="dense" id="duplication">Allow duplicate authentication</FormHelperText>
			</FormGroup>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="file" fullWidth size="small" variant="outlined" type="file"/>
				<FormHelperText margin="dense" id="file">Upload file containing participants</FormHelperText>
			</FormControl>
			<Button onClick={handleFormSubmission}>
				Add Event
			</Button>
		</Box>
	);
}
