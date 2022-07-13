import * as React from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, InputLabel, FormHelperText, Input, Typography } from '@mui/material';
import styles from "./Index.module.scss";

export default function AddEventForm() {
	return (
		<Box
			component="form"
		>
			<Typography variant='h5'>Add Event</Typography>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="name" fullWidth label="Name" variant="outlined" />
				<FormHelperText margin="dense" id="name">Add a name</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField multiline minRows={3} maxRows={3} id="description" fullWidth label="Description" variant="outlined" />
				<FormHelperText margin="dense" id="description">Add a description</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="file" fullWidth label="File" variant="outlined" />
				<FormHelperText margin="dense" id="file">Upload file containing participants</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="date" label="Date" variant="outlined" />
				<TextField id="time" label="Time" variant="outlined" />
				<FormHelperText margin="dense" id="file">Add the start date for the event</FormHelperText>
			</FormControl>
		</Box>
	);
}
