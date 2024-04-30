import * as React from "react";
import {
	Box, Grid, Paper, Typography, FormHelperText, OutlinedInput, InputLabel, MenuItem, FormControl, Select, Skeleton
} from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import styles from "./Report.module.scss"
import AuthenticationManager from '../../../lib/AuthenticationManager';
import { useEffect, useState } from 'react';
import { useRouter } from "next/router"
import { defaultConfig } from '../../../config/default';
import NotificationManager from '../../../lib/NotificationManager';
import { useAppContext } from "../../../context/AppContext";
import ReportCard from "../../../components/ReportCard/ReportCard";
import TemporaryDrawer from "../../../components/TemporaryDrawer/TemporaryDrawer";
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import VerifiedIcon from '@mui/icons-material/Verified';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import { LineChart } from '@mui/x-charts/LineChart';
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

const barGraphSetting = {
	height: 380,
	minWidth: 350,
	yAxis: [{ label: 'Error Count' }],
	grid: { horizontal: true }
};

const lineGraphSetting = {
	height: 180,
	minWidth: 400,
	yAxis: [{ label: 'Time' }],
};

function getStyles(name, personName, theme) {
	return {
		fontWeight:
			personName.indexOf(name) === -1
				? theme.typography.fontWeightRegular
				: theme.typography.fontWeightMedium,
	};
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
	const [numUnverified, setnumUnverified] = useState("");
	const [numManual, setNumManual] = useState("");
	const [numBiometric, setNumBiometric] = useState("");
	const eventReportId = router.query.report;


	const handleClick = (selectedValue) => {
		console.log(`Clicked on: ${selectedValue}`);
		setOpen(!open);
	};

	const handleChange = (event) => {
		const { target: { value } } = event;
		setPersonName(typeof value === 'string' ? value.split(',') : value);

		handleClick(value);
	};

	const Item = styled(Paper)(({ theme }) => ({
		backgroundColor: 'transparent',
		boxShadow: 'none',
		...theme.typography.body2,
		textAlign: 'center',
		color: theme.palette.text.secondary,
	}));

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

	const biometricLatencyXAxisValues = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
	const biometricLatencyYAxisValues = [2, 5.5, 2, 8.5, 1.5, 5, 4, 3, 5, 9];

	const manualLatencyXAxisValues = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
	const manualLatencyYAxisValues = [0.9, 5.5, 2, 8.5, 1.5, 2.6, 3.4, 1, 5, 2];

	const barGraphXAxisValues = ['1', '2', '3', '4', '5', '6', '7', '8', '9',
		'10', '11', '12', '13', '14', '15', '16', '17', '18'];
	const barGraphYAxisValues = [4, 3, 5, 9, 1, 2, 10, 6, 7, 3, 1, 9, 7, 12, 3, 16, 1.8, 7.5];

	const userReportDetails = {
		"participant": "Bernard",
		"status": "true",
		"type": "biometric",
		"errors": "2",
		"latency": "5ms",
		"verifier": "Assane",
		"timeVerified": "11:20pm",
		"timeAdded": "Tuesday, 11th August, 2023 9:15am"
	};

	// const fetchEventReport = () => {
	// 	fetch(defaultConfig.mainApi + `/reports/events/${eventReportId}`, {
	// 		method: "GET",
	// 		mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
	// 		headers: {
	// 			"Content-Type": "application/json",
	// 			"Accept": "application/json",
	// 			"auth-token": AuthenticationManager.getUserToken()
	// 		}
	// 	})
	// 		.then(res => res.json())
	// 		.then(res => {
	// 			console.log(res)
	// 			setEventData(res.event);
	// 			setNumOfAttendees(res.attendeesNumber);
	// 			setParticipants(res.attendees);
	// 			setNumVerified(res.verified);
	// 			setnumUnverified(res.unverified);
	// 			setNumManual(res.manual);
	// 			setNumBiometric(res.biometric);

	// 			setLoading(false);
	// 		})
	// 		.catch(err => {
	// 			console.log(err);
	// 			setLoading(false);
	// 			NotificationManager.notify({ message: "Failed to fetch events from server" });
	// 		});
	// };

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "event_admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/");
		};

		if (eventReportId)
			setLoading(true);

		fetch(defaultConfig.mainApi + `/reports/events/${eventReportId}`, {
			method: "GET",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"auth-token": AuthenticationManager.getUserToken()
			}
		})
			.then(res => res.json())
			.then(res => {
				console.log(res)
				setEventData(res.event);
				setNumOfAttendees(res.attendeesNumber);
				setParticipants(res.attendees);
				setNumVerified(res.verified);
				setnumUnverified(res.unverified);
				setNumManual(res.manual);
				setNumBiometric(res.biometric);

				setLoading(false);
			})
			.catch(err => {
				console.log(err);
				setLoading(false);
				NotificationManager.notify({ message: "Failed to fetch events from server" });
			});

		return function cleanup() {
			setLoading(true);
		};
	}, [eventReportId, router]);


	return <Layout user_role="event_admin" appBarTitle={eventData.name}>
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
											key={participant._id}
											value={participant._id}
											style={getStyles(participant.name, personName, theme)}
										>
											{participant.name}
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
								<Typography variant="body1">{eventData.createdAt ? eventData.createdAt : <Skeleton />}</Typography>
							</Grid>
							<Grid item xs={4} md={4}>
								<Typography variant="subtitle2">Start Date</Typography>
								<Typography variant="body1">{eventData.set_date ? eventData.set_date : <Skeleton />}</Typography>
							</Grid>
							<Grid item xs={4} md={4}>
								<Typography variant="subtitle2">End Date</Typography>
								<Typography variant="body1">{eventData.expiry_date ? eventData.expiry_date : <Skeleton />}</Typography>
							</Grid>
							<Grid item xs={4} md={4}>
								<Typography variant="subtitle2">Administered Entity</Typography>
								<Typography variant="body1">{eventData.creator ? eventData.creator : <Skeleton />}</Typography>
							</Grid>
						</Grid>
					</ItemOne>
				</Grid>

				<Grid item xs={3}>
					<ItemTwo>
						<ReportCard className={styles.Card} number={numVerified} minWidth={185} height={80} text="Verified" Icon={<VerifiedIcon />} />
						<ReportCard className={styles.Card} number={numBiometric} minWidth={185} height={80} text="Biometric" Icon={<FingerprintIcon />} />
						<ReportCard className={styles.Card} number={numManual} minWidth={185} height={80} text="Manual" Icon={<ManageAccountsIcon />} />
						<ReportCard className={styles.Card} number={numUnverified} minWidth={185} height={80} text="Unverified" Icon={<HighlightOffIcon />} />
					</ItemTwo>
				</Grid>

				<Grid item xs={9}>
					<ItemTwo>
						<Grid container spacing={1}>
							<Grid container spacing={1}>
								<Grid item xs={12}>
									<Item>
										<LineChart
											xAxis={[{ label: 'Verification', data: biometricLatencyXAxisValues }]}
											series={[
												{
													data: biometricLatencyYAxisValues,
													label: 'Biometric Verification Latency'
												},
											]}
											{...lineGraphSetting}
										/>
									</Item>
								</Grid>

								<Grid item xs={12}>
									<Item>
										<LineChart
											xAxis={[{ label: 'Verification', data: manualLatencyXAxisValues }]}
											series={[
												{
													data: manualLatencyYAxisValues,
													label: 'Manual Verification Latency'
												},
											]}
											{...lineGraphSetting}
										/>
									</Item>
								</Grid>
							</Grid>
						</Grid>
					</ItemTwo>
				</Grid>

				<Grid item xs={12}>
					<ItemTwo>
						<BarChart
							xAxis={[{ label: 'Verification', scaleType: 'band', data: barGraphXAxisValues }]}
							series={[
								{
									data: barGraphYAxisValues,
									label: 'Errors Per Verification'
								}
							]}
							{...barGraphSetting}
						/>
					</ItemTwo>
				</Grid>
			</Grid>
		</Box>
		<TemporaryDrawer open={open} setOpen={setOpen} user={userReportDetails} handleClick={handleClick} />
	</Layout>
};