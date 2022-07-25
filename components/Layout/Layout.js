import React, {  } from "react"
import Meta from '../Meta'
import Box from '@mui/material/Box';
import { ToastContainer } from 'react-toastify';
import CssBaseline from '@mui/material/CssBaseline';
import NavDrawer from '../NavDrawer/NavDrawer';
import AppBar from '../AppBar/AppBar';


export default function Layout({ children }) {
	return (
		<>
			<Meta title="CMU Identity: Dashboard" />
			<Box sx={{ display: 'flex' }}>
				<CssBaseline />
				<NavDrawer />
				<Box component="main" sx={{ width: "100%" }}>
					<AppBar/>
					<Box component="section" sx={{ flexGrow: 1, p: 3}}>
						{children}
					</Box>
				</Box>
			</Box>
		</>
	);
}
