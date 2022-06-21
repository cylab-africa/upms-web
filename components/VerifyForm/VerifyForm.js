import { Typography, Paper, TextField, Box } from '@mui/material';
import Image from 'next/image';
import Button from '../Button/Button';
import styles from "./VerifyForm.module.scss";

export default function VerifyForm() {
	const handleFormSubmit = () => {

	}
	
	return (
		<>
			<Typography variant="h6" gutterBottom component="div">
				Press your finger to the scanner
			</Typography>
			<Box component="form" className={styles.form} action='#' onSubmit={handleFormSubmit}>
				<Image src="/img/thumb.gif" alt="fingerprint" width="200" height="180" />
				<Box className={styles.buttonContainer}>
					<Button>Verify</Button>
				</Box>
			</Box>
		</>
	)
}
