import { Box, Chip, Typography } from "@mui/material";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import formatDate from "../../../components/DateFormatter";
import Layout from "../../../components/Layout/Layout";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import { selectAllIntegrators, useGetIntegratorsQuery } from "../../../lib/features/integrators/integratorsSlice";
import NotificationManager from "../../../lib/NotificationManager";

export default function Integrators() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const { isLoading: isIntegratorsLoading, isError, error } = useGetIntegratorsQuery();
    const integratorsData = useSelector(selectAllIntegrators);

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        if (integratorsData) {
            setLoading(isIntegratorsLoading);
        }

        if (!integratorsData || isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch integrators!",
                type: "error",
            });
        }
    }, [role, router, integratorsData, error, isError, setLoading, isIntegratorsLoading]);

    // Function to mask sensitive keys
    const maskKey = useCallback((key) => {
        if (!key) return "*****************";
        if (key.length <= 8) return key;

        const firstPart = key.substring(0, 4);
        const lastPart = key.substring(key.length - 4);
        const middlePart = "*".repeat(Math.max(0, key.length - 8));

        return firstPart + middlePart + lastPart;
    }, []);
    const renderSecretKey = useCallback(
        (params, keyType) => {
            const keyValue = params.row[keyType];
            const displayValue = maskKey(keyValue);

            return (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography
                        sx={{
                            fontFamily: "monospace",
                        }}
                    >
                        {displayValue}
                    </Typography>
                </Box>
            );
        },
        [maskKey]
    );

    const headCells = [
        {
            field: "name",
            headerName: "Name",
            flex: 1,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "email",
            headerName: "Email",
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "code",
            headerName: "Code",
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "apiKey",
            headerName: "API Key",
            flex: 2,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => renderSecretKey(params, "apiKey"),
        },
        {
            field: "createdAt",
            headerName: "Created At",
            flex: 1.5,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => formatDate(params.row.createdAt),
        },
        {
            field: "active",
            headerName: "Status",
            flex: 1,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                <Box>
                    <Chip
                        label={params.row.active ? "Active" : "Inactive"}
                        color={params.row.active ? "success" : "error"}
                        size="small"
                        variant="outlined"
                    />
                </Box>
            ),
        },
    ];

    return (
        <Layout user_role={role} title={"Integrators"} appBarTitle="Integrators">
            <Box component={"section"} mt={3}>
                <DataTable
                    title={"Integrators"}
                    columns={headCells}
                    rows={integratorsData}
                    pageSize={10}
                    getRowClassName={(params) => (params.indexRelativeToCurrentPage % 2 === 0 ? "even-row" : "odd-row")}
                />
            </Box>
        </Layout>
    );
}
