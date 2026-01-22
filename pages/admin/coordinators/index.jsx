import { CachedOutlined, EditOutlined } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Box, CircularProgress, IconButton, Modal, Typography } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { IoMdAdd } from "react-icons/io";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ui/ModalButton";
import AddUserForm from "../../../components/UserForm/AddUserForm";
import EditUserForm from "../../../components/UserForm/EditUserForm";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import { selectUsersByRole, useGetUsersQuery, useUpdateUserStatusMutation } from "../../../lib/features/user/userApi";
import NotificationManager from "../../../lib/NotificationManager";
import { getStatusColor } from "../../../utils/getStatusColor";
import styles from "./Index.module.scss";

export default function Coordinators() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();
    const [coordinator, setCoordinator] = useState({});
    const [openModal, setOpenModal] = useState(false);
    const [loadingUsers, setLoadingUsers] = useState({});

    const { isError, error, isLoading: isUsersLoading } = useGetUsersQuery();
    const coordinatorUsersData = useSelector((state) => selectUsersByRole(state, "coordinator"));

    const [updateUserStatus] = useUpdateUserStatusMutation();

    useEffect(() => {
        if (role !== "admin") {
            router.push("/");
            return;
        }
        if (isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch coordinators",
                type: "error",
            });
        }
        setLoading(isUsersLoading);
    }, [role, router, isUsersLoading, setLoading, error, isError]);

    const disableCoordinator = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));

            updateUserStatus({ userId: id, status: false })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Coordinator has been disabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to disable coordinator",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateUserStatus]
    );

    const enableCoordinator = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));

            updateUserStatus({ userId: id, status: true })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Coordinator has been enabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to enable coordinator",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateUserStatus]
    );

    const handleModalClose = () => {
        setOpenModal(false);
    };

    const editCoordinator = useCallback(
        (row) => () => {
            setCoordinator(row);
            setOpenModal(true);
        },
        []
    );

    const headCells = [
        {
            field: "full_name",
            headerName: "Name",
            // width: 250,
            flex: 1,
        },
        {
            field: "email",
            headerName: "Email",
            flex: 1,
            // width: 250,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            flex: 1,
            // width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "active",
            headerName: "Status",
            flex: 1,
            // width: 200,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                <Box>
                    {loadingUsers[params.id] ? (
                        <CircularProgress size={20} />
                    ) : (
                        <Box
                            sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                px: 1.5,
                                py: 0.2,
                                borderRadius: "16px",
                                backgroundColor: getStatusColor(params.row.active ? "active" : "inactive").bg,
                                border: `1px solid ${getStatusColor(params.row.active ? "active" : "inactive").border}`,
                            }}
                        >
                            <Typography
                                variant="caption"
                                sx={{
                                    color: getStatusColor(params.row.active ? "active" : "inactive").text,
                                    fontWeight: 600,
                                }}
                            >
                                {params.row.active ? "Active" : "Inactive"}
                            </Typography>
                        </Box>
                    )}
                </Box>
            ),
        },
        {
            headerName: "Actions",
            field: "actions",
            type: "actions",
            flex: 1,
            // width: 150,
            headerAlign: "center",
            align: "center",
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<EditOutlined color="primary" />}
                    label="Update"
                    onClick={editCoordinator(params.row)}
                    key={params.id}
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
                                key={params.id}
                            >
                                <CachedOutlined color="error" />
                            </Box>
                        }
                        onClick={() => disableCoordinator(params.id)}
                        label="Disable"
                        key={params.id}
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
                                key={params.id}
                            >
                                {/* <TbReload size={16} /> */}
                                <CachedOutlined color="primary" />
                            </Box>
                        }
                        onClick={() => enableCoordinator(params.id)}
                        label="Enable"
                        key={params.id}
                        showInMenu
                    />
                ),
            ],
        },
    ];

    return (
        <Layout user_role={role} title={"Coordinators"} appBarTitle="Coordinators">
            <Box component="section" className={styles.TopSection}>
                <ModalButton text={"Add Coordinator"} startIcon={<IoMdAdd size={20} />}>
                    <AddUserForm onClose={handleModalClose} role={"coordinator"} label={"Coordinator"} />
                </ModalButton>
            </Box>
            {/* <pre>{JSON.stringify(coordinatorUsersData, null, 4)}</pre> */}
            <Box component={"section"}>
                <DataTable title={"Coordinators"} columns={headCells} rows={coordinatorUsersData} pageSize={10} />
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
                        <EditUserForm onClose={handleModalClose} user={coordinator} label={"Coordinator"} />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
