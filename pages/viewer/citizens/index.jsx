import { Box, Typography } from "@mui/material";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import { selectAllCitizens, useGetCitizensQuery } from "../../../lib/features/citizen/citizensApi";
import { getStatusColor } from "../../../utils/getStatusColor";

export default function Citizens() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const { isLoading, isError, error } = useGetCitizensQuery();
    const data = useSelector(selectAllCitizens) || [];

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        if (data) {
            setLoading(isLoading);
        }

        if (!data || isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch citizens!",
            });
        }
    }, [role, router, data, error, isError, setLoading, isLoading]);

    const headCells = [
        // { field: "name", headerName: "Name", width: 300 },
        {
            field: "vid",
            headerName: "VID",
            // width: 270,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "uin",
            headerName: "UIN",
            headerAlign: "center",
            align: "center",
            // width: 200,
            flex: 1,
        },
        {
            field: "previous_auth_time",
            headerName: "Previous Auth Time",
            // width: 200,
            flex: 1,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (params.row.previous_auth_time ? params.row.previous_auth_time : "N/A"),
        },
        {
            field: "is_active",
            headerName: "Status",
            // width: 200
            flex: 1,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                <Box
                    sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        px: 1.5,
                        py: 0.2,
                        borderRadius: "16px",
                        backgroundColor: getStatusColor(params.row.is_active ? "active" : "inactive").bg,
                        border: `1px solid ${getStatusColor(params.row.is_active ? "active" : "inactive").border}`,
                    }}
                >
                    <Typography
                        variant="caption"
                        sx={{
                            color: getStatusColor(params.row.is_active ? "active" : "inactive").text,
                            fontWeight: 600,
                        }}
                    >
                        {params.row.is_active ? "Active" : "Inactive"}
                    </Typography>
                </Box>
            ),
        },
    ];

    return (
        <Layout user_role={role} sx={{ mb: 1 }} title={"Citizens"} appBarTitle="Citizens">
            <Box component={"section"} mt={3}>
                <DataTable title={"Citizens"} columns={headCells} rows={data} pageSize={10} />
            </Box>
        </Layout>
    );
}
