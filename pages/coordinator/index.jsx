import EventIcon from "@mui/icons-material/Event";
import { Box, Grid, Typography } from "@mui/material";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import DataTable from "../../components/DataTable/DataTable";
import Layout from "../../components/Layout/Layout";
import { useAppContext } from "../../context/AppContext";
import { selectCurrentRole } from "../../lib/features/auth/authSlice";
import {
    selectAllPrograms,
    useGetProgramsQuery,
} from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";
import styles from "./styles/Index.module.scss";

export default function Dashboard() {
    const router = useRouter();
    const { setLoading } = useAppContext();

    const role = useSelector(selectCurrentRole);
    const programs = useSelector(selectAllPrograms) || [];
    const {
        error,
        isError,
        isLoading: isProgramsLoading,
    } = useGetProgramsQuery();

    useEffect(() => {
        if (role !== "coordinator") {
            router.push("/");
            return;
        }
        setLoading(isProgramsLoading);

        if (isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch programs",
                type: "error",
            });
        }
    }, [role, router, isProgramsLoading, isError, error, setLoading]);

    const headCells = [
        {
            field: "name",
            headerName: "Name",
            // width: 300,
            flex: 1,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            // width: 300,
            flex: 1,
            align: "center",
            headerAlign: "center",
        },
        {
            field: "startDate",
            headerName: "Start date",
            // width: 300,
            flex: 1,
            align: "center",
            headerAlign: "center",
        },
        {
            field: "endDate",
            headerName: "End date",
            // width: 200,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        // { field: 'attendees', headerName: 'No. of Attendees', width: 200,  headerAlign: 'center', align: 'center', },
    ];

    return (
        <Layout user_role={role} title={"Coordinator"} appBarTitle="Dashboard">
            <Box component="section" className={styles.CardContainer}>
                <Grid container>
                    <Grid item xs={6} sm={4} md={2.4} lg={1.5}>
                        <DashboardCard
                            className={styles.Card}
                            number={programs?.length || 0}
                            text="Programs"
                            Icon={<EventIcon />}
                            link={"/coordinator/programs"}
                        />
                    </Grid>
                </Grid>
            </Box>

            <Box component={"section"} className={styles.TableSection}>
                <Typography variant="h5" sx={{ mb: 1.5 }}>
                    Recent Programs
                </Typography>
                <DataTable
                    title={"Coordinators"}
                    columns={headCells}
                    rows={programs}
                    pageSize={10}
                    height={"60vh"}
                />
            </Box>
        </Layout>
    );
}
