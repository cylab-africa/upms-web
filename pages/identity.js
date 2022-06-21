import { Paper, Box } from '@mui/material';
import styles from '../styles/Identity.module.scss';
import VerifyForm from '../components/VerifyForm/VerifyForm';

export default function identity() {

	const handleFormSubmit = () => {
		console.log("here")
	}
	return (
		<Box className={styles.container}>
			<Paper className={styles.paperContainer} elevation={5}>
				<VerifyForm />
			</Paper>
		</Box>
	)
}
