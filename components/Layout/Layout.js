import React, { useState } from "react"
import Meta from '../Meta'
//import styles from './Layout.module.scss'
import { styled, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import MuiDrawer from '@mui/material/Drawer';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import CssBaseline from '@mui/material/CssBaseline';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import MailIcon from '@mui/icons-material/Mail';
import NavDrawer from '../NavDrawer/NavDrawer';
import AppBar from '../AppBar/AppBar';
import { useEffect } from 'react';
import AuthenticationManager from '../../lib/AuthenticationManager';
import { useRouter } from "next/router";

const drawerWidth = 240;

const DrawerHeader = styled('div')(({ theme }) => ({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'flex-end',
	padding: theme.spacing(0, 1),
	// necessary for content to be below app bar
	...theme.mixins.toolbar,
}));


export default function Layout({ children }) {
	const [open, setOpen] = React.useState(false);
	return (
		<>
			<Meta />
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
