import React from 'react'
import { Typography, Paper, TextField, Box } from '@mui/material';
import Button from '../components/Button/Button';
export default function identity() {
  return (
	  <Box className={styles.container}>
		  <Paper className={styles.paperContainer} elevation={5}>
			  <Typography variant="h6" gutterBottom component="div">
				  Press your finger to the scanner
			  </Typography>
			  <Box component="form" className={styles.form} action='#' onSubmit={handleFormSubmit}>
				  <Typography variant="h6" gutterBottom component="div">
					  Press your finger to the scanner
				  </Typography>
				  <TextField className={styles.input} id="password" fullWidth label="Password" type="password" variant="outlined" />
				  <Box className={styles.buttonContainer}>
					  <Button>Login</Button>
				  </Box>
			  </Box>
		  </Paper>
	  </Box>
  )
}
