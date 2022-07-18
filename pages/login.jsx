import React, { useState } from 'react';
import Meta from '../components/Meta';
import styles from '../styles/Login.module.scss'
import { Typography, Paper, TextField, Box } from '@mui/material';
import Button from '../components/Button/Button';
import { useRouter } from 'next/router';
import { defaultConfig } from '../config/default';
import axios from "axios"

export default function Login() {
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const handleFormSubmit = async () => {
		console.log("submitted");
		/* fetch("http://localhost:3000/users/login", {
			method: "POST",
			mode: "no-cors",
			headers: {
				"Access-Control-Allow-Origin": "*"
			},
			body: JSON.stringify({
				email,
				password
			})
		}) */
		await fetch("http://localhost:3000/users/", {
			mode: "no-cors",
			headers: {
				'Accept': 'application/json',
				"Access-Control-Allow-Origin": "*",
				'Content-Type': 'application/json'
			}
		})
			.then(async res => { console.log(await res.text(), await res.json()) ; return await res.json()})
		.then(res => {
			console.log(res)}
		).catch( err => {
			console.log(err);
		})
		/*let headersList = {
			"Access-Control-Allow-Origin": "*"
		}

		let bodyContent = JSON.stringify({
			"email": "jp@gmail.com",
			"password": "REMOVED"
		});

		let reqOptions = {
			url: "http://localhost:3000/users/login",
			method: "POST",
			headers: headersList,
			data: bodyContent,
		}

		axios.request(reqOptions).then(function (response) {
			console.log(response.data);
		})*/
	}
	const handleEmailChange = (evt) => {
		setEmail(evt.target.value);
	}
	const handlePasswordChange = (evt) => {
		setPassword(evt.target.value);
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
							<TextField className={styles.input} onChange={handleEmailChange} id="email" placeholder="happy@andrew.cmu.edu" fullWidth label="Email" variant="outlined" />
							<TextField className={styles.input} onChange={handlePasswordChange} id="password" placeholder="Your password" fullWidth label="Password" type="password" variant="outlined" />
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
