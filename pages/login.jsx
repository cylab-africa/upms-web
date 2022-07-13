import React from 'react';
import Meta from '../components/Meta';
import styles from '../styles/Login.module.scss'
import { Typography, Paper, TextField, Box } from '@mui/material';
import Button from '../components/Button/Button';
import { useRouter } from 'next/router';

export default function Login() {
	const router = useRouter();

	const handleFormSubmit = () => {
		router.push("/identity");
		console.log("here");
	}

	return (
		<>
			<Meta title='CMU Identity: Login' />
			<main className={styles.main}>
				<Box className={styles.container}>
					<Paper className={styles.paperContainer} elevation={5}>
						<Typography variant="h5" gutterBottom component="div">
							SIGN IN
						</Typography>
						<Box component="form" className={styles.form} action='#' onSubmit={handleFormSubmit}>
							<TextField className={styles.input} id="email" fullWidth label="Email" variant="outlined" />
							<TextField className={styles.input} id="password" fullWidth label="Password" type="password" variant="outlined" />
							<Box className={styles.buttonContainer}>
								<Button onClick={handleFormSubmit}>Login</Button>
							</Box>
						</Box>
					</Paper>
				</Box>
			</main>
		</>
	)
}
