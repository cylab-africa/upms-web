import SecurityIcon from "@mui/icons-material/Security";
import { Box } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import { selectAllPrograms } from "../../../lib/features/program/programSlice";
import NotificationManager from "../../../lib/NotificationManager";

export default function Programs() {
    const router = useRouter();
    const { setLoading } = useAppContext();

    const role = useSelector(selectCurrentRole);
    const {
        error,
        isError,
        isLoading: isProgramsLoading,
    } = useGetProgramsQuery();

    const programs = useSelector(selectAllPrograms) || [];

    useEffect(() => {
        if (role !== "viewer") {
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

    const administerEvent = useCallback(
        (id) => {
            router.push(`programs/${id}`);
        },
        [router]
    );

    const headCells = [
        { field: "name", headerName: "Name", width: 300 },
        {
            field: "createdAt",
            headerName: "Date Created",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "startDate",
            headerName: "Start Date",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "endDate",
            headerName: "End Date",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "status",
            headerName: "Status",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        // { field: 'attendees', headerName: 'Max Attendees', width: 200 },
        {
            field: "actions",
            headerAlign: "center",
            align: "center",
            headerName: "Actions",
            type: "actions",
            width: 120,
            getActions: (params) => [
                <GridActionsCellItem
                    disabled
                    icon={<SecurityIcon />}
                    label="Administer"
                    onClick={() => administerEvent(params.id)}
                    key={params.id}
                    showInMenu
                />,
            ],
        },
    ];

    return (
        <Layout user_role="viewer" title={"Programs"} appBarTitle="Programs">
            <Box component={"section"} sx={{ my: 1 }}>
                <DataTable
                    title={"Programs"}
                    columns={headCells}
                    rows={programs}
                    pageSize={10}
                />
            </Box>
        </Layout>
    );
}
