import { useState } from 'react';
import Box from '@mui/material/Box';
import { TextField, FormControl, FormHelperText, Typography } from '@mui/material';
import styles from "./Index.module.scss";
import Button from "../Button/Button";

export default function AddCoordinatorForm() {
	const [formData, setformData] = useState({});
	const handleFormSubmission = () => {

	}
	return (
		<Box
			component="form"
		>
			<Typography variant='h5'>Add Coordinator</Typography>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="name" size="small" fullWidth label="Name" variant="outlined" />
				<FormHelperText margin="dense" id="name">Enter user a name</FormHelperText>
			</FormControl>
			<FormControl className={styles.FormControl} fullWidth variant='outlined'>
				<TextField id="email" size="small" fullWidth label="Email" variant="outlined" />
				<FormHelperText margin="dense" id="email">Enter user email</FormHelperText>
			</FormControl>
			<Button onClick={handleFormSubmission}>
				Add Coordinator
			</Button>
		</Box>
	);
}
