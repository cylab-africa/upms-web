import { Box, Typography } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { BsEye, BsFilter } from "react-icons/bs";
import { useSelector } from "react-redux";

import AuditLogDrawer from "../../../components/AuditLog/AuditLogDrawer";
import AuditLogModal from "../../../components/AuditLog/AuditLogModal";
import DataTable from "../../../components/DataTable/DataTable";
import formatDate from "../../../components/DateFormatter";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ui/ModalButton";
import { useAppContext } from "../../../context/AppContext";
import {
    selectAllAuditLogs,
    useFilterAuditLogsMutation,
    useGetAuditLogsQuery,
} from "../../../lib/features/audit-logs/auditLogApi";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import NotificationManager from "../../../lib/NotificationManager";

function AuditLogPage() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const [selectedRow, setSelectedRow] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isFiltered, setIsFiltered] = useState(false);
    const [activeFilters, setActiveFilters] = useState(null);

    // Always fetch initial data
    const {
        data: initialLogs,
        error: queryError,
        isError: isQueryError,
        isLoading: isQueryLoading,
    } = useGetAuditLogsQuery();

    // For advanced filtering
    const [filterLogs, { data: filteredLogs, isLoading: isFilterLoading, error: filterError, isError: isFilterError }] =
        useFilterAuditLogsMutation();

    // Determine which data to show
    const displayLogs = isFiltered && filteredLogs ? filteredLogs : initialLogs;
    const allLogs = useSelector(selectAllAuditLogs);

    // Combine loading states
    const isLoading = isQueryLoading || isFilterLoading;

    // Combine error states
    const error = queryError || filterError;
    const isError = isQueryError || isFilterError;

    const handleSearch = async (searchFilters) => {
        const requestData = {
            actor: searchFilters.username || "",
            start_date: searchFilters.fromDate ? searchFilters.fromDate.format("YYYY-MM-DD") : "",
            end_date: searchFilters.toDate ? searchFilters.toDate.format("YYYY-MM-DD") : "",
            limit: 100,
        };

        try {
            await filterLogs(requestData).unwrap();
            setIsFiltered(true);
            setActiveFilters(searchFilters);
        } catch (err) {
            console.error("Filter error:", err);
            NotificationManager.notify({
                message: err.data?.message || "Failed to filter audit logs",
                type: "error",
            });
        }
    };

    const handleClearFilters = () => {
        setIsFiltered(false);
        setActiveFilters(null);
    };

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        setLoading(isLoading);

        if (isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch audit logs!",
                type: "error",
            });
        }
    }, [role, router, isLoading, setLoading, error, isError]);

    const handleViewClick = (row) => {
        setSelectedRow(row);
        setIsDrawerOpen(true);
    };

    const handleDrawerClose = () => {
        setSelectedRow(null);
        setIsDrawerOpen(false);
    };

    const logHeaders = [
        {
            field: "description",
            headerName: "Activity",
            flex: 2,
            minWidth: 300,
        },
        {
            field: "actor",
            headerName: "Performed By",
            flex: 1,
            minWidth: 150,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "type",
            headerName: "Log Type",
            flex: 1,
            minWidth: 120,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                <Box
                    sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        px: 2,
                        py: 0.5,
                        borderRadius: 10,
                        bgcolor: "#E3F2FD",
                        border: "1px solid #90CAF9",
                    }}
                >
                    <Typography
                        sx={{
                            color: "#1565C0",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            letterSpacing: "0.5px",
                            textTransform: "uppercase",
                        }}
                    >
                        {params.value}
                    </Typography>
                </Box>
            ),
        },
        {
            field: "createdAt",
            headerName: "Timestamp",
            flex: 1,
            minWidth: 180,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => {
                return (
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <Typography variant="body2">
                            {params.row?.createdAt ? formatDate(params.row.createdAt, true) : "N/A"}
                        </Typography>
                    </Box>
                );
            },
        },
        {
            headerName: "Actions",
            field: "actions",
            type: "actions",
            headerAlign: "center",
            align: "center",
            width: 80,
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<BsEye />}
                    label="View Details"
                    onClick={() => handleViewClick(params.row)}
                    key={params.id}
                    showInMenu
                />,
            ],
        },
    ];

    const hasLogs = allLogs && allLogs.length > 0;

    return (
        <Layout user_role={role} title="Audit Logs" appBarTitle="Audit Logs">
            <Box component="section" display="flex" justifyContent="space-between" alignItems="center" mb="1rem">
                <Box>
                    {isFiltered && activeFilters && (
                        <Box display="flex" alignItems="center" gap={2}>
                            <Typography variant="body2" color="text.secondary">
                                Showing filtered results
                            </Typography>
                            <Typography
                                variant="body2"
                                color="primary"
                                sx={{ cursor: "pointer", textDecoration: "underline" }}
                                onClick={handleClearFilters}
                            >
                                Clear filters
                            </Typography>
                        </Box>
                    )}
                </Box>

                <ModalButton text="Filter Logs" width={"600px"} startIcon={<BsFilter size={24} />}>
                    <AuditLogModal onSearch={handleSearch} />
                </ModalButton>
            </Box>

            <Box component="section">
                {!hasLogs ? (
                    <Box display="flex" alignItems="center" justifyContent="center" py="10rem">
                        <Typography variant="h5" color="text.secondary">
                            {isFiltered ? "No logs found matching your criteria" : "No audit logs available"}
                        </Typography>
                    </Box>
                ) : (
                    <DataTable
                        title="Audit Logs"
                        columns={logHeaders}
                        rows={allLogs}
                        pageSize={10}
                        loading={isLoading}
                    />
                )}

                <AuditLogDrawer open={isDrawerOpen} onClose={handleDrawerClose} selectedLog={selectedRow} />
            </Box>
        </Layout>
    );
}

export default AuditLogPage;
