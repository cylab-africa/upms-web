import { Box, Modal, IconButton, Typography, Divider } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { useEffect, useState, useCallback } from "react";
import DataTable from "../../../components/DataTable/DataTable";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectUsersByRole,
    useGetUsersQuery,
} from "../../../lib/features/user/userSlice";
import { useSelector } from "react-redux";

export default function Viewers() {
    const router = useRouter();
    const [viewerData, setViewerData] = useState([]);
    const { setLoading } = useAppContext();

    const role = useSelector(selectCurrentRole);

    const { isError, error, isLoading: isUsersLoading } = useGetUsersQuery();
    const viewerUsersData = useSelector((state) =>
        selectUsersByRole(state, "viewer")
    );

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        if (viewerUsersData) {
            setLoading(isUsersLoading);
        }

        if (!viewerUsersData || isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch viewers!",
            });
        }
    }, [
        role,
        router,
        viewerUsersData,
        isError,
        error,
        setLoading,
        isUsersLoading,
    ]);

    const headCells = [
        { field: "full_name", headerName: "Name", width: 300 },
        {
            field: "email",
            headerName: "Email",
            width: 300,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "createdAt",
            headerName: "Created At",
            width: 250,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "is_active",
            headerName: "Status",
            width: 200,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                <Typography>
                    {params.row.active ? "Active" : "Inactive"}
                </Typography>
            ),
        },
    ];

    return (
        <Layout user_role="viewer">
            <Box component={"section"}>
                <Divider sx={{ mb: 1 }} />
                <DataTable
                    title={"Viewers"}
                    columns={headCells}
                    rows={viewerUsersData}
                    pageSize={10}
                />
            </Box>
        </Layout>
    );
}
