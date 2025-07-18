import { CachedOutlined, EditOutlined } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Box, Chip, CircularProgress, IconButton, Modal, Typography } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { IoMdAdd } from "react-icons/io";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import AddIntegratorForm from "../../../components/Integrators/AddIntegratorForm";
import EditIntegratorForm from "../../../components/Integrators/EditIntegratorForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ui/ModalButton";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectAllIntegrators,
    useGetIntegratorsQuery,
    useGetWebhookTypesQuery,
    useRegenerateApiKeyMutation,
    useUpdateIntegratorStatusMutation,
} from "../../../lib/features/integrators/integratorsSlice";
import NotificationManager from "../../../lib/NotificationManager";

export default function Integrators() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);
    const [integrator, setIntegrator] = useState({});
    const [openModal, setOpenModal] = useState(false);
    const [newKeys, setNewKeys] = useState({});
    const [loadingIntegrators, setLoadingIntegrators] = useState({});

    const { isLoading: isIntegratorsLoading, isError, error } = useGetIntegratorsQuery();
    const integratorsData = useSelector(selectAllIntegrators);

    const { data: webhookTypes } = useGetWebhookTypesQuery();

    const [updateIntegratorStatus] = useUpdateIntegratorStatusMutation();
    const [regenerateApiKey] = useRegenerateApiKeyMutation();

    useEffect(() => {
        if (role !== "event_admin") {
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

    const handleModalClose = () => {
        setOpenModal(false);
    };

    const editIntegrator = useCallback(
        (row) => () => {
            setIntegrator(row);
            setOpenModal(true);
        },
        []
    );

    const handleRegenerateKey = useCallback(
        (id) => {
            setLoadingIntegrators((prev) => ({ ...prev, [id + "key"]: true }));
            regenerateApiKey(id)
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "API key regenerated successfully",
                        type: "success",
                    });
                    setNewKeys((prev) => ({
                        ...prev,
                        [id]: res.data?.apiKey,
                    }));
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to regenerate API key",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingIntegrators((prev) => ({ ...prev, [id + "key"]: false }));
                });
        },
        [regenerateApiKey]
    );

    const disableIntegrator = useCallback(
        (id) => {
            setLoadingIntegrators((prev) => ({ ...prev, [id]: true }));
            updateIntegratorStatus({ integratorId: id, status: false })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Integrator has been disabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to disable Integrator",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingIntegrators((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateIntegratorStatus]
    );

    const enableIntegrator = useCallback(
        (id) => {
            setLoadingIntegrators((prev) => ({ ...prev, [id]: true }));
            updateIntegratorStatus({ integratorId: id, status: true })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Integrator has been enabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to enable Integrator",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingIntegrators((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateIntegratorStatus]
    );

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return new Intl.DateTimeFormat("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);
    };

    // Function to mask sensitive keys
    const maskKey = (key) => {
        if (!key) return "*****************";
        if (key.length <= 8) return key;

        const firstPart = key.substring(0, 4);
        const lastPart = key.substring(key.length - 4);
        const middlePart = "*".repeat(Math.max(0, key.length - 8));

        return firstPart + middlePart + lastPart;
    };

    const renderSecretKey = useCallback(
        (params, keyType) => {
            const keyValue = params.row[keyType];

            // Check if this is a newly generated API key
            const isNewKey = newKeys[params.id] && keyType === "apiKey";
            const displayValue = isNewKey ? newKeys[params.id] : maskKey(keyValue);

            return (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography
                        sx={{
                            fontFamily: "monospace",
                            color: isNewKey ? "success.main" : "inherit",
                            fontWeight: isNewKey ? "bold" : "normal",
                        }}
                    >
                        {displayValue}
                    </Typography>
                    {/* {keyType === "apiKey" && (
                        <Tooltip title="Regenerate API Key">
                            <IconButton
                                size="small"
                                onClick={() => handleRegenerateKey(params.id)}
                                disabled={loadingIntegrators[params.id + "key"]}
                            >
                                {loadingIntegrators[params.id + "key"] ? (
                                    <CircularProgress size={20} />
                                ) : (
                                    <KeyOutlined fontSize="small" />
                                )}
                            </IconButton>
                        </Tooltip>
                    )} */}
                </Box>
            );
        },
        [maskKey, loadingIntegrators, newKeys]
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
        // {
        //     field: "accessKey",
        //     headerName: "Access Key",
        //     flex: 2,
        //     headerAlign: "left",
        //     align: "left",
        //     renderCell: (params) => renderSecretKey(params, "accessKey"),
        // },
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
                    {loadingIntegrators[params.id] ? (
                        <CircularProgress size={20} />
                    ) : (
                        <Chip
                            label={params.row.active ? "Active" : "Inactive"}
                            color={params.row.active ? "success" : "error"}
                            size="small"
                            variant="outlined"
                        />
                    )}
                </Box>
            ),
        },
        {
            headerName: "Actions",
            field: "actions",
            type: "actions",
            flex: 1,
            headerAlign: "center",
            align: "center",
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<EditOutlined color="primary" />}
                    label="Edit"
                    onClick={editIntegrator(params.row)}
                    key={`edit-${params.id}`}
                    showInMenu
                />,
                params.row.active ? (
                    <GridActionsCellItem
                        icon={
                            <Box
                                sx={{
                                    display: "flex",
                                    gap: 0.5,
                                    alignItems: "center",
                                    cursor: "pointer",
                                }}
                                variant="text"
                                color="inherit"
                                key={`disable-${params.id}`}
                            >
                                <CachedOutlined color="error" />
                            </Box>
                        }
                        label="Disable"
                        onClick={() => disableIntegrator(params.id)}
                        key={`disable-${params.id}`}
                        showInMenu
                    />
                ) : (
                    <GridActionsCellItem
                        icon={
                            <Box
                                sx={{
                                    display: "flex",
                                    gap: 0.5,
                                    alignItems: "center",
                                    cursor: "pointer",
                                }}
                                variant="text"
                                color="inherit"
                                key={`enable-${params.id}`}
                            >
                                <CachedOutlined color="primary" />
                            </Box>
                        }
                        label="Enable"
                        onClick={() => enableIntegrator(params.id)}
                        key={`enable-${params.id}`}
                        showInMenu
                    />
                ),
            ],
        },
    ];

    return (
        <Layout user_role={role} title={"Integrators"} appBarTitle="Integrators">
            <Box
                component="section"
                sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    mb: 2,
                    gap: 2,
                }}
            >
                <ModalButton text={"Add Integrator"} startIcon={<IoMdAdd size={20} />}>
                    <AddIntegratorForm webhookTypes={webhookTypes || ["POST"]} onClose={handleModalClose} />
                </ModalButton>
            </Box>

            <Box component={"section"}>
                <DataTable
                    title={"Integrators"}
                    columns={headCells}
                    rows={integratorsData}
                    pageSize={10}
                    getRowClassName={(params) => (params.indexRelativeToCurrentPage % 2 === 0 ? "even-row" : "odd-row")}
                />
            </Box>

            <Modal
                open={openModal}
                onClose={handleModalClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box className="Modal">
                    <Box className="CloseButton">
                        <IconButton onClick={handleModalClose}>
                            <CloseIcon sx={{ color: "#fff" }} />
                        </IconButton>
                    </Box>
                    <Box className="ContentWrapper">
                        <EditIntegratorForm
                            onClose={handleModalClose}
                            integrator={integrator}
                            webhookTypes={webhookTypes || ["POST"]}
                        />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
