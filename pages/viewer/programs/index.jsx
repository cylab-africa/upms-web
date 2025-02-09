import { useEffect, useState, useCallback } from "react";
import { Box } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { defaultConfig } from "../../../config/default";
import NotificationManager from "../../../lib/NotificationManager";
import DataTable from "../../../components/DataTable/DataTable";
import SecurityIcon from "@mui/icons-material/Security";
import { useAppContext } from "../../../context/AppContext";
import { useSelector } from "react-redux";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import { selectAllPrograms } from "../../../lib/features/program/programSlice";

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
            field: "set_date",
            headerName: "Start Date",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "expiry_date",
            headerName: "End Date",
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
