import CloseIcon from "@mui/icons-material/Close";
import {
    Box,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Typography,
} from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { BsEye } from "react-icons/bs";
import { CgPlayListSearch } from "react-icons/cg";
import { useSelector } from "react-redux";

import AuditLogModal from "../../../components/AuditLog/AuditLogModal";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import { useAppContext } from "../../../context/AppContext";
import {
    selectAllAuditLogs,
    useFilterAuditLogsMutation,
    useGetAuditLogsQuery,
} from "../../../lib/features/auditLog/auditLogSlice";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import NotificationManager from "../../../lib/NotificationManager";
import formatDate from "../../../components/DateFormatter";

function AuditLogPage() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const [selectedRow, setSelectedRow] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedUsername, setSelectedUsername] = useState("");
    const [filters, setFilters] = useState({
        programName: "",
        username: "",
        activity: "",
        fromDate: null,
        toDate: null,
    });

    const {
        error,
        isError,
        isLoading: isLoadingBasic,
    } = useGetAuditLogsQuery();

    // For advanced filtering
    const [filterLogs, { isLoading: isLoadingFiltered }] =
        useFilterAuditLogsMutation();

    const allLogs = useSelector(selectAllAuditLogs);
    const isLoading = isLoadingBasic || isLoadingFiltered;

    const handleSearch = async (searchFilters) => {
        setLoading(isLoadingFiltered);
        const requestData = {
            actor: selectedUsername || "",
            start_date: searchFilters?.fromDate || "",
            end_date: searchFilters?.toDate || "",
            limit: 20,
        };
        try {
            await filterLogs(requestData).unwrap();
            // console.log("response", response);
            setLoading(isLoadingFiltered);
        } catch (err) {
            setLoading(isLoadingFiltered);
            console.log(err);
            NotificationManager.notify({
                message: err.data?.message || "Failed to fetch Audit logs",
                type: "error",
            });
        }
    };

    useEffect(() => {
        if (role !== "admin") {
            router.push("/");
            return;
        }

        if (allLogs) {
            setLoading(isLoading);
        }

        if (isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch Audit logs!",
            });
        }

        // handleSearch(filters);
    }, [
        role,
        router,
        isLoading,
        setLoading,
        error,
        isError,
        allLogs,
        // filters,
        // handleSearch,
    ]);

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
            // width: 500,
            flex: 1,
        },
        {
            field: "actor",
            headerName: "Created By",
            // width: 250,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "type",
            headerName: "Log Type",
            // width: 250,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "createdAt",
            headerName: "Timestamp",
            // width: 200,
            flex: 1,
            headerAlign: "center",
            align: "center",
            valueGetter: (params) => formatDate(params.row.createdAt, true),
        },
        {
            headerName: "Actions",
            field: "actions",
            type: "actions",
            headerAlign: "center",
            align: "center",
            // width: 100,
            flex: 1,
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<BsEye />}
                    label="View More"
                    onClick={() => handleViewClick(params.row)}
                    key={params.id}
                    showInMenu
                />,
            ],
        },
    ];

    return (
        <Layout user_role={role} title="Audit Logs" appBarTitle="Audit Logs">
            <Box
                component="section"
                display="flex"
                justifyContent="flex-end"
                mb="1rem"
            >
                <ModalButton
                    text="Search Logs"
                    startIcon={<CgPlayListSearch size={24} />}
                >
                    <AuditLogModal
                        filters={filters}
                        setSelectedUsername={setSelectedUsername}
                        selectedUsername={selectedUsername}
                        setFilters={setFilters}
                        onSearch={handleSearch}
                    />
                </ModalButton>
            </Box>

            <Box component="section">
                {!allLogs?.length > 0 ? (
                    <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        py="10rem"
                    >
                        <Typography variant="h5" color="primary">
                            Activity Logs not found
                        </Typography>
                    </Box>
                ) : (
                    <DataTable
                        title="Audit Logs"
                        columns={logHeaders}
                        rows={allLogs}
                        pageSize={10}
                    />
                )}

                <Drawer
                    open={isDrawerOpen}
                    onClose={handleDrawerClose}
                    anchor="right"
                    variant="temporary"
                >
                    {selectedRow && (
                        <Box sx={{ p: 3, width: 400 }}>
                            <Box display="flex" gap={4} alignItems="center">
                                <IconButton onClick={handleDrawerClose}>
                                    <CloseIcon />
                                </IconButton>
                                <Typography variant="h6">
                                    Activity Log Details
                                </Typography>
                            </Box>
                            <Divider />
                            <List>
                                <ListItem>
                                    <ListItemText
                                        primary="Description"
                                        secondary={selectedRow.description}
                                    />
                                </ListItem>
                                <ListItem>
                                    <ListItemText
                                        primary="Username"
                                        secondary={selectedRow.actor}
                                    />
                                </ListItem>
                                <ListItem>
                                    <ListItemText
                                        primary="Log Type"
                                        secondary={selectedRow.type}
                                    />
                                </ListItem>
                                <ListItem>
                                    <ListItemText
                                        primary="Start Date"
                                        secondary={new Date(
                                            selectedRow.createdAt
                                        ).toDateString()}
                                    />
                                </ListItem>
                                <ListItem>
                                    <ListItemText
                                        primary="End Date"
                                        secondary={new Date(
                                            selectedRow.updatedAt
                                        ).toDateString()}
                                    />
                                </ListItem>
                            </List>
                        </Box>
                    )}
                </Drawer>
            </Box>
        </Layout>
    );
}

export default AuditLogPage;
