import React, { } from "react"
import Meta from '../Meta'
import Box from '@mui/material/Box';
import { ToastContainer } from 'react-toastify';
import CssBaseline from '@mui/material/CssBaseline';
import NavDrawer from '../NavDrawer/NavDrawer';
import AppBar from '../AppBar/AppBar';
import { useState } from "react";
import ReloadPageView from "../ReloadPageView";
import { useAppContext } from "../../context/AppContext";


export default function Layout({ children, user_role="" }) {
	const { isLoading, setLoading} = useAppContext()
	
	return (
		<>
			<Meta title="CMU Identity: Dashboard" />
			<Box sx={{ display: 'flex' }}>
				<CssBaseline />
				<NavDrawer user_role={user_role} />
				<Box component="main" sx={{ width: "100%" }}>
					<AppBar />
					{isLoading && 
						<ReloadPageView />
					}
					{!isLoading &&
						<Box component="section" sx={{ flexGrow: 1, p: 3 }}>
							{children}
						</Box>
					}
				</Box>
			</Box>
		</>
	);
}
