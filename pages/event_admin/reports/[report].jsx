import * as React from "react";
import {
	Box, Grid, Paper, Typography, FormHelperText, OutlinedInput, InputLabel, MenuItem, FormControl, Select, Skeleton
} from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from '../../../lib/AuthenticationManager';
import { useEffect, useState } from 'react';
import { useRouter } from "next/router"
import { defaultConfig } from '../../../config/default';
import NotificationManager from '../../../lib/NotificationManager';
import { useAppContext } from "../../../context/AppContext";
import TemporaryDrawer from "../../../components/TemporaryDrawer/TemporaryDrawer";
import { styled } from '@mui/material/styles';
import { BarChart } from '@mui/x-charts/BarChart';
import { useTheme } from '@mui/material/styles';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
	PaperProps: {
		style: {
			maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
			width: 250,
		},
	},
};

function getStyles(name, personName, theme) {
	return {
		fontWeight:
			personName.indexOf(name) === -1
				? theme.typography.fontWeightRegular
				: theme.typography.fontWeightMedium,
	};
};


const chartSetting = {
	yAxis: [{
		label: 'Count',
	}],
	height: 380,
	minWidth: 300
};


export default function EventsReport() {
	const router = useRouter();
	const theme = useTheme();
	const { isLoading, setLoading } = useAppContext();
	const [eventData, setEventData] = useState([]);
	const [open, setOpen] = useState(false);
	const [personName, setPersonName] = useState([]);
	const [participants, setParticipants] = useState([]);
	const [numOfAttendees, setNumOfAttendees] = useState("");
	const [numVerified, setNumVerified] = useState("");
	const [numUnverified, setNumUnverified] = useState("");
	const [numManual, setNumManual] = useState("");
	const [numBiometric, setNumBiometric] = useState("");
	const [userReportDetails, setUserReportDetails] = useState([]);
	const eventReportId = router.query.report;


	const ItemOne = styled(Paper)(({ theme }) => ({
		backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#fff',
		...theme.typography.body2,
		padding: theme.spacing(1),
		textAlign: 'center',
		color: theme.palette.text.secondary,
		height: 120
	}));

	const ItemTwo = styled(Paper)(({ theme }) => ({
		backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#fff',
		...theme.typography.body2,
		padding: theme.spacing(1),
		textAlign: 'center',
		color: theme.palette.text.secondary,
		height: 400
	}));


	const fetchEventData = async () => {
		fetch(defaultConfig.mainApi + `/reports/events/${eventReportId}`, {
			method: "GET",
			cache: "no-cache",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"auth-token": AuthenticationManager.getUserToken()
			}
		})
			.then(res => res.json())
			.then(res => {
				setEventData(res.event);
				setNumOfAttendees(res.attendeesNumber);
				setParticipants(res.attendees);
				setNumVerified(res.verified);
				setNumUnverified(res.unverified);
				setNumManual(res.manual);
				setNumBiometric(res.biometric);

				setLoading(false);
			})
			.catch(err => {
				console.log(err);
				setLoading(false);
				NotificationManager.notify({ message: "Failed to fetch events from server" });
			});
	};

	const fetchParticipantData = async (participantId) => {
		fetch(defaultConfig.mainApi + `/reports/events/${eventReportId}/participants/` + participantId, {
			method: "GET",
			cache: "no-cache",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"auth-token": AuthenticationManager.getUserToken()
			}
		})
			.then(res => res.json())
			.then(res => {
				setUserReportDetails(res);
				setLoading(false);
			})
			.catch(err => {
				console.log(err);
				setLoading(false);
				NotificationManager.notify({ message: "Failed to fetch events from server" });
			});
	};

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "event_admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/");
		};

		if (eventReportId) {
			setLoading(true);
			fetchEventData();
		};

		return function cleanup() {
			setLoading(true);
		};
	}, [eventReportId, router]);


	const handleClick = (selectedId) => {
		if (selectedId) {
			fetchParticipantData(selectedId);
		};

		setOpen(!open);
	};

	const handleChange = (event) => {
		const { target: { value } } = event;
		setPersonName(typeof value === 'string' ? value.split(',') : value);
		handleClick(value);

		setTimeout(() => {
			setPersonName([]);
		}, 100);
		setUserReportDetails([]);
	};

	return <Layout user_role="event_admin" appBarTitle={eventData?.name}>
		<Box sx={{ flexGrow: 1 }}>
			<Grid container spacing={1}>
				<Grid item xs={3}>
					<ItemOne>
						<FormControl sx={{ m: 1, width: 230 }} fullWidth variant='outlined'>
							<InputLabel id="demo-multiple-name-label">Name</InputLabel>
							<Select
								labelId="demo-multiple-name-label"
								id="demo-multiple-name"
								value={personName}
								onChange={handleChange}
								input={<OutlinedInput label="Name" />}
								MenuProps={MenuProps}
							>
								{
									participants.map((participant) => (
										<MenuItem
											key={participant?._id}
											value={participant?._id}
											style={getStyles(participant?.name, personName, theme)}
										>
											{participant?.name}
										</MenuItem>
									))
								}
							</Select>
							<FormHelperText margin="dense" id="nameLabel">Select participant</FormHelperText>
						</FormControl>
					</ItemOne>
				</Grid>

				<Grid item xs={9}>
					<ItemOne>
						<Grid container spacing={1}>
							<Grid item xs={4} md={4}>
								<Typography variant="subtitle2">Number of Attendees</Typography>
								<Typography variant="body1">{numOfAttendees ? numOfAttendees : <Skeleton />}</Typography>
							</Grid>
							<Grid item xs={4} md={4}>
								<Typography variant="subtitle2">Date Created</Typography>
								<Typography variant="body1">{eventData.createdAt ? eventData?.createdAt : <Skeleton />}</Typography>
							</Grid>
							<Grid item xs={4} md={4}>
								<Typography variant="subtitle2">Start Date</Typography>
								<Typography variant="body1">{eventData.set_date ? eventData?.set_date : <Skeleton />}</Typography>
							</Grid>
							<Grid item xs={4} md={4}>
								<Typography variant="subtitle2">End Date</Typography>
								<Typography variant="body1">{eventData.expiry_date ? eventData?.expiry_date : <Skeleton />}</Typography>
							</Grid>
							<Grid item xs={4} md={4}>
								<Typography variant="subtitle2">Administered Entity</Typography>
								<Typography variant="body1">{eventData.assigned_admin ? eventData?.assigned_admin.name : <Skeleton />}</Typography>
							</Grid>
						</Grid>
					</ItemOne>
				</Grid>

				<Grid item xs={12}>
					<ItemTwo>
						<BarChart
							xAxis={[
								{
									scaleType: 'band',
									data: ['Verified', 'Biometric', 'Manual', 'Unverified']
								}
							]}
							series={[
								{
									data: [numVerified, numBiometric, numManual, numUnverified],
									label: 'Status'
								}
							]}
							{...chartSetting}
						/>
					</ItemTwo>
				</Grid>
			</Grid>
		</Box>
		<TemporaryDrawer open={open} setOpen={setOpen} user={userReportDetails} handleClick={handleClick} />
	</Layout>
};
