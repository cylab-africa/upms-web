import * as React from "react";
import { Box, Grid, Paper, CircularProgress } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import styles from "./Report.module.scss";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { defaultConfig } from "../../../config/default";
import NotificationManager from "../../../lib/NotificationManager";
import { useAppContext } from "../../../context/AppContext";
import ReportCard from "../../../components/ReportCard/ReportCard";
import EventIcon from "@mui/icons-material/Event";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import VerifiedIcon from "@mui/icons-material/Verified";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import { styled } from "@mui/material/styles";

import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Typography from "@mui/material/Typography";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import PillBadge from "../../../components/PillBadge";
import { TbCalendarEvent } from "react-icons/tb";
import { DataGrid, GridToolbarQuickFilter, GridToolbarContainer, GridToolbar } from "@mui/x-data-grid";
import { PieChart } from "@mui/x-charts/PieChart";
import dayjs from "dayjs";
import { DemoContainer, DemoItem } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import formatDate from "../../../components/DateFormatter";
import Button from "../../../components/ui/Button";

const currentDate = dayjs();
const pieChartSize = {
    minWidth: 200,
    height: 200,
};

export default function EventsReport() {
    const router = useRouter();
    const { isLoading, setLoading } = useAppContext();
    const [eventData, setEventData] = useState([]);
    const [data, setData] = useState([]);
    const [numEvent, setNumEvent] = useState("");
    const [numVerified, setNumVerified] = useState("");
    const [numUnverified, setNumUnverified] = useState("");
    const [numManual, setNumManual] = useState("");
    const [numBiometric, setNumBiometric] = useState("");
    const [selectedStartDate, setSelectedStartDate] = useState(null);
    const [selectedEndDate, setSelectedEndDate] = useState(null);
    const [isButtonLoading, setIsButtonLoading] = useState(false);

    const handleEventReport = useCallback(
        (params) => {
            router.push("reports/" + params.id);
        },
        [router]
    );

    const Item = styled(Paper)(({ theme }) => ({
        backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
        ...theme.typography.body2,
        padding: theme.spacing(2),
        textAlign: "center",
        color: theme.palette.text.secondary,
    }));

    const TableItem = styled(Paper)(({ theme }) => ({
        backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
        ...theme.typography.body2,
        padding: theme.spacing(2),
        textAlign: "center",
        color: theme.palette.text.secondary,
        height: 480,
    }));

    const PieItem = styled(Paper)(({ theme }) => ({
        backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
        ...theme.typography.body2,
        padding: theme.spacing(2),
        textAlign: "center",
        color: theme.palette.text.secondary,
        height: 235,
    }));

    const DateItem = styled(Paper)(({ theme }) => ({
        backgroundColor: "transparent",
        boxShadow: "none",
        ...theme.typography.body2,
        textAlign: "center",
        color: theme.palette.text.secondary,
    }));

    const Div = styled("div")(({ theme }) => ({
        ...theme.typography.button,
        backgroundColor: theme.palette.background.paper,
    }));

    const headCells = [
        { field: "name", headerName: "Event", width: 350 },
        { field: "createdAt", headerName: "Creation Date", width: 200 },
        { field: "set_date", headerName: "Start Date", width: 150 },
        { field: "expiry_date", headerName: "End Date", width: 150 },
    ];

    const alignedColumns = headCells.map((column) => ({
        ...column,
        align: "left",
        headerAlign: "left",
    }));

    const rows = eventData.map((row) => {
        row.id = row._id;
        return row;
    });

    const fetchEvents = () => {
        fetch(defaultConfig.mainApi + "/reports", {
            method: "GET",
            mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "auth-token": AuthenticationManager.getUserToken(),
            },
        })
            .then((res) => res.json())
            .then((res) => {
                let events = res.events.map((item) => ({
                    ...item,
                    attendees: item.attendees_number,
                }));
                setEventData(events);

                const statuses = [
                    { value: res.open, label: "Open" },
                    { value: res.close, label: "Close" },
                    { value: res.pending, label: "Pending" },
                ];
                setData(statuses);

                setNumEvent(res.eventsNumber);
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
                    message: "Failed to fetch Programs from server",
                });
            });
    };

    const fetchEventsByDate = (startDate, endDate) => {
        setIsButtonLoading(true);
        fetch(defaultConfig.mainApi + `/reports?start=${startDate}&end=${endDate}`, {
            method: "GET",
            mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "auth-token": AuthenticationManager.getUserToken(),
            },
        })
            .then((res) => res.json())
            .then((res) => {
                let events = res.events.map((item) => ({
                    ...item,
                    attendees: item.attendees_number,
                }));
                setEventData([]);
                setEventData(events);

                const statuses = [
                    { value: res.open, label: "Open" },
                    { value: res.close, label: "Close" },
                    { value: res.pending, label: "Pending" },
                ];
                setData(statuses);

                setNumEvent(res.eventsNumber);
                setNumVerified(res.verified);
                setNumUnverified(res.unverified);
                setNumManual(res.manual);
                setNumBiometric(res.biometric);

                setIsButtonLoading(false);
            })
            .catch((err) => {
                console.log(err);
                setIsButtonLoading(false);
                NotificationManager.notify({
                    message: "Failed to fetch Programs from server",
                });
            });
    };

    useEffect(() => {
        const user = AuthenticationManager.getLoggedUser();
        if (!user || user.role !== "event_admin") {
            AuthenticationManager.deleteSavedUser();
            router.push("/");
        }

        setLoading(true);
        fetchEvents();

        return function cleanup() {
            setLoading(true);
        };
    }, [router]);

    return (
        <Layout user_role="event_admin" title={"Reports"} appBarTitle="Reports">
            <Box component="section" sx={{ display: { xs: "none", md: "block" }, mb: 4 }}>
                <Grid container spacing={2}>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <ReportCard
                            className={styles.Card}
                            number={numEvent}
                            minWidth={190}
                            height={100}
                            text="Programs"
                            Icon={<EventIcon />}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <ReportCard
                            className={styles.Card}
                            number={numVerified}
                            minWidth={190}
                            height={100}
                            text="Verified"
                            Icon={<VerifiedIcon />}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <ReportCard
                            className={styles.Card}
                            number={numBiometric}
                            minWidth={190}
                            height={100}
                            text="Biometric"
                            Icon={<FingerprintIcon />}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <ReportCard
                            className={styles.Card}
                            number={numManual}
                            minWidth={190}
                            height={100}
                            text="Manual"
                            Icon={<ManageAccountsIcon />}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <ReportCard
                            className={styles.Card}
                            number={numUnverified}
                            minWidth={190}
                            height={100}
                            text="Unverified"
                            Icon={<HighlightOffIcon />}
                        />
                    </Grid>
                </Grid>
            </Box>

            <Box component={"section"} sx={{ display: { xs: "block", md: "none" }, mb: 2 }}>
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
                                <PillBadge number={numEvent} text="Programs" Icon={<TbCalendarEvent size={20} />} />
                            </Grid>
                            <Grid item>
                                <PillBadge number={numVerified} text="Verified" Icon={<VerifiedIcon size={20} />} />
                            </Grid>
                            <Grid item>
                                <PillBadge
                                    number={numBiometric}
                                    text="Biometric"
                                    Icon={<FingerprintIcon size={20} />}
                                />
                            </Grid>
                            <Grid item>
                                <PillBadge number={numManual} text="Manual" Icon={<ManageAccountsIcon size={20} />} />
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

            <Box>
                <Grid container spacing={2}>
                    <Grid item xs={12} md={4} lg={3}>
                        <Item sx={{ marginBottom: "1.0rem" }}>
                            <Div>{"Duration"}</Div>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DemoContainer components={["DatePicker", "DatePicker"]}>
                                    <Box display={"flex"} flexDirection={"column"} gap={2} sx={{ width: "100%" }}>
                                        <DateItem>
                                            <DemoItem>
                                                <DatePicker
                                                    slotProps={{ textField: { size: "small" } }}
                                                    maxDate={currentDate}
                                                    label="Start Date"
                                                    value={selectedStartDate}
                                                    onChange={(newStartDate) => setSelectedStartDate(newStartDate)}
                                                />
                                            </DemoItem>
                                        </DateItem>
                                        <DateItem>
                                            <DemoItem>
                                                <DatePicker
                                                    slotProps={{ textField: { size: "small" } }}
                                                    maxDate={currentDate}
                                                    label="End Date"
                                                    value={selectedEndDate}
                                                    onChange={(newEndDate) => setSelectedEndDate(newEndDate)}
                                                />
                                            </DemoItem>
                                        </DateItem>
                                        <DateItem>
                                            {!isButtonLoading && (
                                                <Button
                                                    fullWidth={true}
                                                    size={"small"}
                                                    onClick={() => {
                                                        if (selectedStartDate.isAfter(selectedEndDate)) {
                                                            NotificationManager.notify({
                                                                message: "Start date must be less than end date",
                                                            });
                                                        } else {
                                                            fetchEventsByDate(
                                                                formatDate(selectedStartDate["$d"]),
                                                                formatDate(selectedEndDate["$d"])
                                                            );
                                                        }
                                                    }}
                                                    disabled={!selectedStartDate || !selectedEndDate}
                                                >
                                                    VIEW
                                                </Button>
                                            )}
                                            {isButtonLoading && <CircularProgress sx={{ color: "#009647" }} />}
                                        </DateItem>
                                    </Box>
                                </DemoContainer>
                            </LocalizationProvider>
                        </Item>

                        <PieItem sx={{ mt: 3.5 }}>
                            <Div>{"Event Statistics"}</Div>
                            <PieChart
                                slotProps={{
                                    legend: {
                                        itemMarkWidth: 20,
                                        itemMarkHeight: 4,
                                        markGap: 5,
                                        itemGap: 10,
                                        labelStyle: {
                                            fontSize: 14,
                                        },
                                    },
                                }}
                                series={[
                                    {
                                        paddingAngle: 5,
                                        innerRadius: 80,
                                        outerRadius: 50,
                                        data,
                                        highlightScope: { faded: "global", highlighted: "item" },
                                        faded: {
                                            innerRadius: 60,
                                            additionalRadius: -10,
                                            color: "gray",
                                        },
                                    },
                                ]}
                                {...pieChartSize}
                            />
                        </PieItem>
                    </Grid>
                    <Grid item xs={12} md={8} lg={9}>
                        <TableItem>
                            <div style={{ height: "48vh" }}>
                                <DataGrid
                                    rows={rows}
                                    sx={{
                                        ".MuiDataGrid-cell:focus": {
                                            outline: "none",
                                        },
                                        "& .MuiDataGrid-row:hover": {
                                            cursor: "pointer",
                                            color: "#009647",
                                        },
                                    }}
                                    disableColumnMenu={false}
                                    pageSize={8}
                                    rowsPerPageOptions={[8, 16, 32, 100]}
                                    checkboxSelection={false}
                                    onRowClick={handleEventReport}
                                    columns={alignedColumns}
                                    density="compact"
                                    components={{
                                        Toolbar: () => (
                                            <GridToolbarContainer>
                                                <GridToolbar />
                                                <div style={{ marginLeft: "auto" }}>
                                                    <GridToolbarQuickFilter />
                                                </div>
                                            </GridToolbarContainer>
                                        ),
                                    }}
                                />
                            </div>
                        </TableItem>
                    </Grid>
                </Grid>
            </Box>
        </Layout>
    );
}
