import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import {
    Box,
    Grid,
    Paper,
    CircularProgress,
    Typography,
    Accordion,
    AccordionSummary,
    AccordionDetails,
} from "@mui/material";
import EventIcon from "@mui/icons-material/Event";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import VerifiedIcon from "@mui/icons-material/Verified";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CloseIcon from "@mui/icons-material/Close";
import { styled } from "@mui/material/styles";
import { TbCalendarEvent } from "react-icons/tb";
import {
    DataGrid,
    GridToolbarQuickFilter,
    GridToolbarContainer,
    GridToolbar,
} from "@mui/x-data-grid";
import { PieChart } from "@mui/x-charts/PieChart";
import { BarChart } from "@mui/x-charts";
import dayjs from "dayjs";
import { DemoContainer, DemoItem } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import Layout from "../../../components/Layout/Layout";
import ReportCard from "../../../components/ReportCard/ReportCard";
import Button from "../../../components/Button/Button";
import PillBadge from "../../../components/PillBadge";
import formatDate from "../../../components/DateFormatter";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";

import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Report.module.scss";
import {
    selectAllReports,
    selectReportStats,
    useGetReportsQuery,
} from "../../../lib/features/reports/reportsSlice";

export default function ReportsPage() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);
    const [selectedStartDate, setSelectedStartDate] = useState(null);
    const [selectedEndDate, setSelectedEndDate] = useState(null);

    const {
        data: reportData,
        isLoading,
        error,
    } = useGetReportsQuery(
        selectedStartDate && selectedEndDate
            ? {
                  startDate: formatDate(selectedStartDate["$d"]),
                  endDate: formatDate(selectedEndDate["$d"]),
              }
            : undefined
    );

    const eventData = useSelector(selectAllReports);
    const stats = useSelector(selectReportStats);

    const currentDate = dayjs();
    const pieChartSize = {
        minWidth: 200,
        height: 200,
    };

    const Item = styled(Paper)(({ theme }) => ({
        backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "white",
        ...theme.typography.body2,
        padding: theme.spacing(2),
        textAlign: "center",
        color: theme.palette.text.secondary,
    }));

    const TableItem = styled(Paper)(({ theme }) => ({
        backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "white",
        ...theme.typography.body2,
        padding: theme.spacing(2),
        textAlign: "center",
        color: theme.palette.text.secondary,
        height: 480,
        width: "100%",
    }));

    const PieItem = styled(Paper)(({ theme }) => ({
        backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "white",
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

    useEffect(() => {
        if (role !== "admin") {
            router.push("/");
            return;
        }
        setLoading(isLoading);
    }, [role, router, isLoading, setLoading]);

    const handleEventReport = useCallback(
        (params) => {
            router.push(`reports/${params.id}`);
        },
        [router]
    );

    const handleDateSearch = () => {
        if (selectedStartDate.isAfter(selectedEndDate)) {
            NotificationManager.notify({
                message: "Start date must be less than end date",
                type: "error",
            });
            return;
        }
    };

    const headCells = [
        { field: "name", headerName: "Name", width: 350 },
        { field: "createdAt", headerName: "Creation Date", width: 200 },
        { field: "startDate", headerName: "Start Date", width: 150 },
        { field: "endDate", headerName: "End Date", width: 150 },
    ].map((column) => ({
        ...column,
        align: "left",
        headerAlign: "left",
    }));

    if (error) {
        NotificationManager.notify({
            message: "Failed to fetch reports data",
            type: "error",
        });
    }

    return (
        <Layout user_role={role} title="Reports" appBarTitle="Reports">
            <Box
                component="section"
                sx={{ display: { xs: "none", md: "block" }, mb: 4 }}
            >
                <Grid container spacing={2}>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <ReportCard
                            className={styles.Card}
                            number={stats?.eventsNumber}
                            minWidth={190}
                            height={100}
                            text="Programs"
                            Icon={<EventIcon />}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <ReportCard
                            className={styles.Card}
                            number={stats?.verified}
                            minWidth={190}
                            height={100}
                            text="Verified"
                            Icon={<VerifiedIcon />}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <ReportCard
                            className={styles.Card}
                            number={stats?.biometric}
                            minWidth={190}
                            height={100}
                            text="Biometric"
                            Icon={<FingerprintIcon />}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <ReportCard
                            className={styles.Card}
                            number={stats?.manual}
                            minWidth={190}
                            height={100}
                            text="Manual"
                            Icon={<ManageAccountsIcon />}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <ReportCard
                            className={styles.Card}
                            number={stats?.unverified}
                            minWidth={190}
                            height={100}
                            text="Unverified"
                            Icon={<HighlightOffIcon />}
                        />
                    </Grid>
                </Grid>
            </Box>

            <Box
                component="section"
                sx={{ display: { xs: "block", md: "none" }, mb: 2 }}
            >
                <Accordion>
                    <AccordionSummary
                        expandIcon={<ArrowDownwardIcon />}
                        aria-controls="panel1-content"
                        id="panel1-header"
                    >
                        <Typography
                            variant="body2"
                            sx={{ fontWeight: 600 }}
                            color="primary"
                        >
                            View Details
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Grid container>
                            <Grid item>
                                <PillBadge
                                    number={stats?.eventsNumber}
                                    text="Programs"
                                    Icon={<TbCalendarEvent size={20} />}
                                />
                            </Grid>
                            <Grid item>
                                <PillBadge
                                    number={stats?.verified}
                                    text="Verified"
                                    Icon={<VerifiedIcon size={20} />}
                                />
                            </Grid>
                            <Grid item>
                                <PillBadge
                                    number={stats?.biometric}
                                    text="Biometric"
                                    Icon={<FingerprintIcon size={20} />}
                                />
                            </Grid>
                            <Grid item>
                                <PillBadge
                                    number={stats?.manual}
                                    text="Manual"
                                    Icon={<ManageAccountsIcon size={20} />}
                                />
                            </Grid>
                            <Grid item>
                                <PillBadge
                                    number={stats?.unverified}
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
                                <DemoContainer
                                    components={["DatePicker", "DatePicker"]}
                                >
                                    <Box
                                        display="flex"
                                        flexDirection="column"
                                        gap={2}
                                        sx={{ width: "100%" }}
                                    >
                                        <DateItem>
                                            <DemoItem>
                                                <DatePicker
                                                    slotProps={{
                                                        textField: {
                                                            size: "small",
                                                        },
                                                    }}
                                                    maxDate={currentDate}
                                                    label="Start Date"
                                                    value={selectedStartDate}
                                                    onChange={
                                                        setSelectedStartDate
                                                    }
                                                />
                                            </DemoItem>
                                        </DateItem>
                                        <DateItem>
                                            <DemoItem>
                                                <DatePicker
                                                    slotProps={{
                                                        textField: {
                                                            size: "small",
                                                        },
                                                    }}
                                                    maxDate={currentDate}
                                                    label="End Date"
                                                    value={selectedEndDate}
                                                    onChange={
                                                        setSelectedEndDate
                                                    }
                                                />
                                            </DemoItem>
                                        </DateItem>
                                        <DateItem>
                                            {!isLoading ? (
                                                <Button
                                                    fullWidth
                                                    size="small"
                                                    onClick={handleDateSearch}
                                                    disabled={
                                                        !selectedStartDate ||
                                                        !selectedEndDate
                                                    }
                                                >
                                                    VIEW
                                                </Button>
                                            ) : (
                                                <CircularProgress
                                                    sx={{ color: "primary.main" }}
                                                />
                                            )}
                                        </DateItem>
                                    </Box>
                                </DemoContainer>
                            </LocalizationProvider>
                        </Item>
                        <PieItem sx={{ mt: 3.5 }}>
                            <Div>{"Program Statistics"}</Div>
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
                                        innerRadius: 30,
                                        outerRadius: 50,
                                        data: stats?.statuses || [],
                                        highlightScope: {
                                            faded: "global",
                                            highlighted: "item",
                                        },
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
                                    rows={eventData}
                                    columns={headCells}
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
                                    rowHeight={37.5}
                                    components={{
                                        Toolbar: () => (
                                            <GridToolbarContainer>
                                                <GridToolbar />
                                                <div
                                                    style={{
                                                        marginLeft: "auto",
                                                    }}
                                                >
                                                    <GridToolbarQuickFilter />
                                                </div>
                                            </GridToolbarContainer>
                                        ),
                                    }}
                                    loading={isLoading}
                                />
                            </div>
                        </TableItem>
                    </Grid>
                </Grid>
            </Box>
        </Layout>
    );
}
