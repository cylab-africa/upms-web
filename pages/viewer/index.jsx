import UserIcon from "@mui/icons-material/SupervisorAccount";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Grid,
    Typography,
} from "@mui/material";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import DataTable from "../../components/DataTable/DataTable";
import Layout from "../../components/Layout/Layout";
import { useAppContext } from "../../context/AppContext";
import styles from "./styles/Index.module.scss";

import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import EventIcon from "@mui/icons-material/Event";
import { MdGroups } from "react-icons/md";
import { useSelector } from "react-redux";
import PillBadge from "../../components/PillBadge";
import { selectCurrentRole } from "../../lib/features/auth/authSlice";
import { useGetDashboardDataQuery } from "../../lib/features/dashboard/dashboardSlice";
import { selectUsersByRole } from "../../lib/features/user/userSlice";

export default function Dashboard() {
    const router = useRouter();

    const { setLoading } = useAppContext();

    const role = useSelector(selectCurrentRole);

    const { data: dashboardData, isLoading: isDashboardDataLoading } =
        useGetDashboardDataQuery();

         const viewerUsersData = useSelector((state) =>
                selectUsersByRole(state, "viewer")
            );

    // Process user counts for UserBreakdown
    const userCounts = {
        Admin: dashboardData?.users?.numberOfAdmins ?? 0,
        ProgramAdmins: dashboardData?.users?.numberOfProgramAdmins ?? 0,
        Coordinators: dashboardData?.users?.numberOfCoordinators ?? 0,
        Viewers: dashboardData?.users?.numberOfViewers ?? 0,
        Participants: dashboardData?.citizens?.numberOfAll ?? 0,
        Integrators: dashboardData?.integrators?.numberOfAll ?? 0,
    };
    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        setLoading(isDashboardDataLoading);
    }, [role, isDashboardDataLoading, router, setLoading]);

    if (!dashboardData) {
        return null; // @TODO make a loading spinner
    }
    // const fetchEvents = async () => {
    //     try {
    //         const response = await fetch(defaultConfig.mainApi + "/programs", {
    //             method: "GET",
    //             headers: {
    //                 "Content-Type": "application/json",
    //                 Accept: "application/json",
    //                 "auth-token": AuthenticationManager.getUserToken(),
    //             },
    //         });
    //         const res = await response.json();
    //         const length = res.data.length;
    //         setEventCount(length);

    //         let recent = res.data.slice(length - 5, length);
    //         recent.sort(
    //             (a, b) => new Date(b.created_date) - new Date(a.created_date)
    //         );

    //         recent = recent.map((item) => ({
    //             ...item,
    //             attendees: item.attendees_number,
    //         }));

    //         setEvents(recent);
    //         return true;
    //     } catch (err) {
    //         console.log(err);
    //         return false;
    //     }
    // };

    // const fetchUsers = async () => {
    //     try {
    //         const response = await fetch(defaultConfig.mainApi + "/users", {
    //             method: "GET",
    //             headers: {
    //                 "Content-Type": "application/json",
    //                 Accept: "application/json",
    //                 "auth-token": AuthenticationManager.getUserToken(),
    //             },
    //         });

    //         const res = await response.json();

    //         const admins = res.data.filter((row) => row.role === "admin");
    //         const coordinators = res.data.filter(
    //             (row) => row.role === "coordinator"
    //         );
    //         const viewers = res.data.filter((row) => row.role === "viewer");

    //         setAdminCount(admins.length);
    //         setCoordinatorCount(coordinators.length);
    //         setViewerCount(viewers.length);
    //         return true;
    //     } catch (err) {
    //         console.log(err);
    //         return false;
    //     }
    // };

    // useEffect(() => {
    //   const user = AuthenticationManager.getLoggedUser();
    //   if (!user || user.role !== "viewer") {
    //     AuthenticationManager.deleteSavedUser();
    //     router.push("/");
    //   }
    //   if (fetchEvents()) {
    //     setLoading(false);
    //   } else {
    //     setLoading(false);
    //     NotificationManager.notify({ message: "Failed to fetch programs" });
    //   }
    //   if (fetchUsers()) {
    //     setLoading(false);
    //   } else {
    //     setLoading(false);
    //     NotificationManager.notify({ message: "Failed to fetch users data" });
    //   }

    //   return function cleanup() {
    //     setLoading(true);
    //   };
    // }, [router]);

    const headCells = [
        { field: "name", headerName: "Name", width: 300 },
        {
            field: "createdAt",
            headerName: "Date Created",
            width: 300,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "startDate",
            headerName: "Start date",
            width: 300,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "endDate",
            headerName: "End date",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        // { field: 'attendees', headerName: 'No. of Attendees', width: 200 },
    ];

    return (
        <Layout user_role={role} appBarTitle="Dashboard" title={"Dashboard"}>
            <Box
                component="section"
                sx={{ display: { xs: "none", md: "block" }, mb: 4 }}
            >
                <Grid container spacing={2}>
                    <Grid item xs={6} sm={4} md={4} lg={2}>
                        <DashboardCard
                            className={styles.Card}
                            number={dashboardData.programs.numberOfPrograms}
                            text="Programs"
                            Icon={<EventIcon />}
                            link={"/viewer/programs"}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={4} lg={2}>
                        <DashboardCard
                            className={styles.Card}
                            number={userCounts.Admin}
                            text="Admins"
                            Icon={<AdminPanelSettingsIcon />}
                            link={"/viewer/admins"}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={4} lg={2}>
                        <DashboardCard
                            className={styles.Card}
                            number={userCounts.Coordinators}
                            text="Coordinators"
                            Icon={<UserIcon />}
                            link={"/viewer/coordinators"}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={4} lg={2}>
                        <DashboardCard
                            className={styles.Card}
                            number={userCounts.Viewers}
                            text="Viewers"
                            Icon={<MdGroups />}
                            link={"/viewer/viewers"}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={4} lg={2}>
                        <DashboardCard
                            className={styles.Card}
                            number={userCounts.Participants}
                            text="Citizens"
                            Icon={<MdGroups />}
                            link={"/viewer/participants"}
                        />
                    </Grid>
                    <Grid item xs={6} sm={4} md={4} lg={2}>
                        <DashboardCard
                            className={styles.Card}
                            number={userCounts.Integrators}
                            text="Integrators"
                            Icon={<MdGroups />}
                            link={"/viewer/integrators"}
                        />
                    </Grid>
                </Grid>
            </Box>

            <Box
                component={"section"}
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
                            color={"primary"}
                        >
                            {" "}
                            View Details
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Grid container>
                            <Grid item>
                                <PillBadge
                                    number={
                                        dashboardData.programs.numberOfPrograms
                                    }
                                    text="Programs"
                                    Icon={<EventIcon size={20} />}
                                />
                            </Grid>
                            <Grid item>
                                <PillBadge
                                    number={userCounts.Admin}
                                    text="Admins"
                                    Icon={
                                        <AdminPanelSettingsIcon
                                            size={20}
                                            color="success"
                                        />
                                    }
                                />
                            </Grid>
                            <Grid item>
                                <PillBadge
                                    number={userCounts.Coordinators}
                                    text="Coordinators"
                                    Icon={
                                        <UserIcon
                                            size={20}
                                            sx={{ color: "red" }}
                                        />
                                    }
                                />
                            </Grid>
                            <Grid item>
                                <PillBadge
                                    number={userCounts.Viewers}
                                    text="Viewers"
                                    Icon={<MdGroups size={20} />}
                                />
                            </Grid>
                            <Grid item>
                                <PillBadge
                                    number={userCounts.Participants}
                                    text="Viewers"
                                    Icon={<MdGroups size={20} />}
                                />
                            </Grid>
                        </Grid>
                    </AccordionDetails>
                </Accordion>
            </Box>

            <Box component={"section"} className={styles.TableSection}>
                <Typography variant="h5" sx={{ mb: 1.5 }}>
                    Recent Programs
                </Typography>
                <DataTable
                    title={"Dashboard"}
                    columns={headCells}
                    // rows={dashboardData.programs.list}
                    rows={viewerUsersData}
                    pageSize={10}
                    height={"60vh"}
                />
            </Box>
        </Layout>
    );
}
