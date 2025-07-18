import * as React from "react";
import {
    Box,
    Grid,
    Paper,
    Typography,
    FormHelperText,
    OutlinedInput,
    InputLabel,
    MenuItem,
    FormControl,
    Select,
    Skeleton,
    CircularProgress,
    Button,
    useMediaQuery,
    Divider,
    Accordion,
    AccordionSummary,
    AccordionDetails,
} from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import styles from "./Report.module.scss";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { defaultConfig } from "../../../config/default";
import NotificationManager from "../../../lib/NotificationManager";
import { useAppContext } from "../../../context/AppContext";
import ReportCard from "../../../components/ReportCard/ReportCard";
import TemporaryDrawer from "../../../components/TemporaryDrawer/TemporaryDrawer";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import VerifiedIcon from "@mui/icons-material/Verified";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import { LineChart } from "@mui/x-charts/LineChart";
import { styled } from "@mui/material/styles";
import { BarChart } from "@mui/x-charts/BarChart";
import { useTheme } from "@mui/material/styles";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PillBadge from "../../../components/PillBadge";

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
    yAxis: [{ label: "Error Count" }],
    grid: { horizontal: true },
};

const lineGraphSetting = {
    height: 180,
    minWidth: 400,
    yAxis: [{ label: "Time" }],
};

function getStyles(name, personName, theme) {
    return {
        fontWeight:
            personName.indexOf(name) === -1 ? theme.typography.fontWeightRegular : theme.typography.fontWeightMedium,
    };
}

export default function EventsReport() {
    const router = useRouter();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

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

    const Item = styled(Paper)(({ theme }) => ({
        backgroundColor: "transparent",
        boxShadow: "none",
        ...theme.typography.body2,
        textAlign: "center",
        color: theme.palette.text.secondary,
    }));

    const ItemOne = styled(Paper)(({ theme }) => ({
        backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
        ...theme.typography.body2,
        padding: theme.spacing(1),
        textAlign: "center",
        color: theme.palette.text.secondary,
        minHeight: 100,
    }));

    const ItemTwo = styled(Paper)(({ theme }) => ({
        backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
        ...theme.typography.body2,
        padding: theme.spacing(1),
        textAlign: "center",
        color: theme.palette.text.secondary,
        // height: 400
    }));

    const biometricLatencyXAxisValues = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const biometricLatencyYAxisValues = [2, 5.5, 2, 8.5, 1.5, 5, 4, 3, 5, 9];

    const manualLatencyXAxisValues = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const manualLatencyYAxisValues = [0.9, 5.5, 2, 8.5, 1.5, 2.6, 3.4, 1, 5, 2];

    const barGraphXAxisValues = [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "10",
        "11",
        "12",
        "13",
        "14",
        "15",
        "16",
        "17",
        "18",
    ];
    const barGraphYAxisValues = [4, 3, 5, 9, 1, 2, 10, 6, 7, 3, 1, 9, 7, 12, 3, 16, 1.8, 7.5];

    const fetchEventData = async () => {
        fetch(defaultConfig.mainApi + `/reports/programs/${eventReportId}`, {
            method: "GET",
            cache: "no-cache",
            mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "auth-token": AuthenticationManager.getUserToken(),
            },
        })
            .then((res) => res.json())
            .then((res) => {
                setEventData(res.event);
                setNumOfAttendees(res.attendeesNumber);
                setParticipants(res.attendees);
                setNumVerified(res.verified);
                setNumUnverified(res.unverified);
                setNumManual(res.manual);
                setNumBiometric(res.biometric);

                setLoading(false);
            })
            .catch((err) => {
                console.log(err);
                setLoading(false);
                NotificationManager.notify({
                    message: "Failed to fetch programs from server",
                });
            });
    };

    const fetchParticipantData = async (participantId) => {
        fetch(defaultConfig.mainApi + `/reports/programs/${eventReportId}/participants/` + participantId, {
            method: "GET",
            cache: "no-cache",
            mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "auth-token": AuthenticationManager.getUserToken(),
            },
        })
            .then((res) => res.json())
            .then((res) => {
                setUserReportDetails(res);
                setLoading(false);
            })
            .catch((err) => {
                console.log(err);
                setLoading(false);
                NotificationManager.notify({
                    message: "Failed to fetch programs from server",
                });
            });
    };

    useEffect(() => {
        const user = AuthenticationManager.getLoggedUser();
        if (!user || user.role !== "admin") {
            AuthenticationManager.deleteSavedUser();
            router.push("/");
        }

        if (eventReportId) {
            setLoading(true);
            fetchEventData();
        }

        return function cleanup() {
            setLoading(true);
        };
    }, [eventReportId, router]);

    const handleClick = (selectedId) => {
        if (selectedId) {
            fetchParticipantData(selectedId);
        }

        setOpen(!open);
    };

    const handleChange = (event) => {
        const {
            target: { value },
        } = event;
        setPersonName(typeof value === "string" ? value.split(",") : value);
        handleClick(value);

        setTimeout(() => {
            setPersonName([]);
        }, 100);
        setUserReportDetails([]);
    };

    const [openModal, setOpenModal] = useState(false);
    const [modalContent, setModalContent] = useState(null);

    const handleOpenModal = (content) => {
        setModalContent(content);
        setOpenModal(true);
    };

    return (
        <Layout
            user_role="admin"
            appBarTitle={
                (eventData?.name?.length > 30 ? `${eventData?.name.slice(0, 30) + "..."}` : eventData?.name) ||
                "Program Details"
            }
            title={eventData?.name || "Program Details"}
        >
            <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={2}>
                    <Grid item xs={12} sx={{ display: { xs: "block", md: "none" } }}>
                        <ItemOne>
                            <Grid container spacing={1}>
                                <Grid item xs={12} sm={6} md={4}>
                                    <Box display={"flex"} justifyContent={"left"} alignItems={"center"} gap={1}>
                                        <Typography variant="subtitle2">Number of Attendees:</Typography>
                                        <Typography variant="body1">
                                            {numOfAttendees ? numOfAttendees : <Skeleton />}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6} md={4}>
                                    <Box display={"flex"} justifyContent={"left"} alignItems={"center"} gap={1}>
                                        <Typography variant="subtitle2">Administered Entity:</Typography>
                                        <Typography variant="body1">
                                            {eventData.assigned_admin ? eventData?.assigned_admin.name : <Skeleton />}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6} md={4}>
                                    <Box display={"flex"} justifyContent={"left"} alignItems={"center"} gap={1}>
                                        <Typography variant="subtitle2">Start Date:</Typography>
                                        <Typography variant="body1">
                                            {eventData.set_date ? eventData?.set_date : <Skeleton />}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6} md={4}>
                                    <Box display={"flex"} justifyContent={"left"} alignItems={"center"} gap={1}>
                                        <Typography variant="subtitle2">End Date:</Typography>
                                        <Typography variant="body1">
                                            {eventData.expiry_date ? eventData?.expiry_date : <Skeleton />}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6} md={4}>
                                    <Box display={"flex"} justifyContent={"left"} alignItems={"center"} gap={1}>
                                        <Typography variant="subtitle2">Date Created:</Typography>
                                        <Typography variant="body1">
                                            {eventData.createdAt ? eventData?.createdAt : <Skeleton />}
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </ItemOne>
                        <Box component={"section"} sx={{ mt: 2 }}>
                            <Accordion>
                                <AccordionSummary
                                    expandIcon={<ArrowDownwardIcon />}
                                    aria-controls="panel1-content"
                                    id="panel1-header"
                                >
                                    <Typography variant="body2" sx={{ fontWeight: 600 }} color={"primary"}>
                                        {" "}
                                        View Details
                                    </Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Grid container>
                                        <Grid item>
                                            <PillBadge
                                                number={numVerified}
                                                text="Verified"
                                                Icon={<VerifiedIcon size={20} />}
                                            />
                                        </Grid>
                                        <Grid item>
                                            <PillBadge
                                                number={numBiometric}
                                                text="Biometric"
                                                Icon={<FingerprintIcon size={20} />}
                                            />
                                        </Grid>
                                        <Grid item>
                                            <PillBadge
                                                number={numManual}
                                                text="Manual"
                                                Icon={<ManageAccountsIcon size={20} />}
                                            />
                                        </Grid>
                                        <Grid item>
                                            <PillBadge
                                                number={numUnverified}
                                                text="Unverified"
                                                Icon={<HighlightOffIcon size={20} />}
                                            />
                                        </Grid>
                                    </Grid>
                                </AccordionDetails>
                            </Accordion>
                        </Box>
                    </Grid>

                    <Grid item xs={12} md={2.4}>
                        <ItemOne>
                            <FormControl sx={{ m: "auto" }} fullWidth variant="outlined">
                                <InputLabel id="demo-multiple-name-label">Name</InputLabel>
                                <Select
                                    labelId="demo-multiple-name-label"
                                    id="demo-multiple-name"
                                    value={personName}
                                    onChange={handleChange}
                                    input={<OutlinedInput label="Name" />}
                                    MenuProps={MenuProps}
                                >
                                    {participants.map((participant) => (
                                        <MenuItem
                                            key={participant?._id}
                                            value={participant?._id}
                                            style={getStyles(participant?.name, personName, theme)}
                                        >
                                            {participant?.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                                <FormHelperText margin="dense" id="nameLabel">
                                    Select participant
                                </FormHelperText>
                            </FormControl>
                        </ItemOne>
                    </Grid>

                    <Grid item xs={12} md={9.6} sx={{ display: { xs: "none", md: "block" } }}>
                        <ItemOne>
                            <Grid container spacing={1}>
                                <Grid item xs={12} sm={6} md={4}>
                                    <Box display={"flex"} justifyContent={"left"} alignItems={"center"} gap={1}>
                                        <Typography variant="subtitle2">Number of Attendees:</Typography>
                                        <Typography variant="body1">
                                            {numOfAttendees ? numOfAttendees : <Skeleton />}
                                        </Typography>
                                    </Box>
                                </Grid>

                                <Grid item xs={12} sm={6} md={4}>
                                    <Box display={"flex"} justifyContent={"left"} alignItems={"center"} gap={1}>
                                        <Typography variant="subtitle2">Administered Entity:</Typography>
                                        <Typography variant="body1">
                                            {eventData.assigned_admin ? eventData?.assigned_admin.name : <Skeleton />}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6} md={4}>
                                    <Box display={"flex"} justifyContent={"left"} alignItems={"center"} gap={1}>
                                        <Typography variant="subtitle2">Start Date:</Typography>
                                        <Typography variant="body1">
                                            {eventData.set_date ? eventData?.set_date : <Skeleton />}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6} md={4}>
                                    <Box display={"flex"} justifyContent={"left"} alignItems={"center"} gap={1}>
                                        <Typography variant="subtitle2">End Date:</Typography>
                                        <Typography variant="body1">
                                            {eventData.expiry_date ? eventData?.expiry_date : <Skeleton />}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6} md={4}>
                                    <Box display={"flex"} justifyContent={"left"} alignItems={"center"} gap={1}>
                                        <Typography variant="subtitle2">Date Created:</Typography>
                                        <Typography variant="body1">
                                            {eventData.createdAt ? eventData?.createdAt : <Skeleton />}
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </ItemOne>
                    </Grid>

                    <Grid item xs={2.4} sx={{ display: { xs: "none", md: "block" } }}>
                        <ItemTwo>
                            <ReportCard
                                className={styles.Card}
                                number={numVerified}
                                minWidth={185}
                                height={80}
                                text="Verified"
                                Icon={<VerifiedIcon />}
                            />
                            <ReportCard
                                className={styles.Card}
                                number={numBiometric}
                                minWidth={185}
                                height={80}
                                text="Biometric"
                                Icon={<FingerprintIcon />}
                            />
                            <ReportCard
                                className={styles.Card}
                                number={numManual}
                                minWidth={185}
                                height={80}
                                text="Manual"
                                Icon={<ManageAccountsIcon />}
                            />
                            <ReportCard
                                className={styles.Card}
                                number={numUnverified}
                                minWidth={185}
                                height={80}
                                text="Unverified"
                                Icon={<HighlightOffIcon />}
                            />
                        </ItemTwo>
                    </Grid>

                    <Grid item xs={12} md={9.6}>
                        <ItemTwo>
                            <Grid container spacing={1}>
                                <Grid container spacing={1}>
                                    <Grid item xs={12}>
                                        {isMobile ? (
                                            <Button
                                                variant="outlined"
                                                onClick={() =>
                                                    handleOpenModal(
                                                        <Item>
                                                            <LineChart
                                                                xAxis={[
                                                                    {
                                                                        label: "Verification",
                                                                        data: biometricLatencyXAxisValues,
                                                                    },
                                                                ]}
                                                                series={[
                                                                    {
                                                                        data: biometricLatencyYAxisValues,
                                                                        label: "Biometric Verification Latency",
                                                                    },
                                                                ]}
                                                                {...lineGraphSetting}
                                                            />
                                                        </Item>
                                                    )
                                                }
                                            >
                                                {" "}
                                                View Biometric Verification Latency
                                            </Button>
                                        ) : (
                                            <Item>
                                                <LineChart
                                                    xAxis={[
                                                        {
                                                            label: "Verification",
                                                            data: biometricLatencyXAxisValues,
                                                        },
                                                    ]}
                                                    series={[
                                                        {
                                                            data: biometricLatencyYAxisValues,
                                                            label: "Biometric Verification Latency",
                                                        },
                                                    ]}
                                                    {...lineGraphSetting}
                                                />
                                            </Item>
                                        )}
                                    </Grid>
                                    <Divider />
                                    <Grid item xs={12}>
                                        {isMobile ? (
                                            <Button
                                                variant="outlined"
                                                onClick={() =>
                                                    handleOpenModal(
                                                        <Item>
                                                            <LineChart
                                                                xAxis={[
                                                                    {
                                                                        label: "Verification",
                                                                        data: manualLatencyXAxisValues,
                                                                    },
                                                                ]}
                                                                series={[
                                                                    {
                                                                        data: manualLatencyYAxisValues,
                                                                        label: "Manual Verification Latency",
                                                                    },
                                                                ]}
                                                                {...lineGraphSetting}
                                                            />
                                                        </Item>
                                                    )
                                                }
                                            >
                                                {" "}
                                                View Manual Verification Latency
                                            </Button>
                                        ) : (
                                            <Item>
                                                <LineChart
                                                    sx={{ mt: 4 }}
                                                    xAxis={[
                                                        {
                                                            label: "Verification",
                                                            data: manualLatencyXAxisValues,
                                                        },
                                                    ]}
                                                    series={[
                                                        {
                                                            data: manualLatencyYAxisValues,
                                                            label: "Manual Verification Latency",
                                                        },
                                                    ]}
                                                    {...lineGraphSetting}
                                                />
                                            </Item>
                                        )}
                                    </Grid>
                                    <Grid item xs={12}>
                                        {isMobile ? (
                                            <Button
                                                variant="outlined"
                                                onClick={() =>
                                                    handleOpenModal(
                                                        <Item>
                                                            <BarChart
                                                                xAxis={[
                                                                    {
                                                                        label: "Verification",
                                                                        scaleType: "band",
                                                                        data: barGraphXAxisValues,
                                                                    },
                                                                ]}
                                                                series={[
                                                                    {
                                                                        data: barGraphYAxisValues,
                                                                        label: "Errors Per Verification",
                                                                    },
                                                                ]}
                                                                {...barGraphSetting}
                                                            />
                                                        </Item>
                                                    )
                                                }
                                            >
                                                View Errors Per Verification
                                            </Button>
                                        ) : (
                                            <Item>
                                                <BarChart
                                                    sx={{ mt: 4 }}
                                                    xAxis={[
                                                        {
                                                            label: "Verification",
                                                            scaleType: "band",
                                                            data: barGraphXAxisValues,
                                                        },
                                                    ]}
                                                    series={[
                                                        {
                                                            data: barGraphYAxisValues,
                                                            label: "Errors Per Verification",
                                                        },
                                                    ]}
                                                    {...barGraphSetting}
                                                />
                                            </Item>
                                        )}
                                    </Grid>
                                </Grid>
                            </Grid>
                        </ItemTwo>
                    </Grid>
                </Grid>
            </Box>
            <TemporaryDrawer open={open} setOpen={setOpen} user={userReportDetails} handleClick={handleClick} />
            <GraphModal open={openModal} onClose={() => setOpenModal(false)} title="Graph Details">
                {modalContent}
            </GraphModal>
        </Layout>
    );
}

const GraphModal = ({ open, onClose, title, children }) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                {title}
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    sx={{
                        position: "absolute",
                        right: 8,
                        top: 8,
                        color: (theme) => theme.palette.grey[500],
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>{children}</DialogContent>
        </Dialog>
    );
};
