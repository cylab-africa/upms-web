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
import styles from "./Admin.module.scss";

export default function Admins() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();
    const [admin, setAdmin] = useState({});
    const [openModal, setOpenModal] = useState(false);
    const [loadingUsers, setLoadingUsers] = useState({});

    const { isLoading: isUsersLoading, isError, error } = useGetUsersQuery();
    const adminUsersData = useSelector((state) => selectUsersByRole(state, "admin"));

    const [updateUserStatus] = useUpdateUserStatusMutation();

    useEffect(() => {
        if (role !== "admin") {
            router.push("/");
            return;
        }

        if (adminUsersData) {
            setLoading(isUsersLoading);
        }

        if (isError || !adminUsersData) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch administrators!",
                type: "error",
            });
        }
    }, [role, router, adminUsersData, error, isError, setLoading, isUsersLoading]);

    const disableAdmin = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));

            updateUserStatus({ userId: id, status: false })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Admin has been disabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to disable admin",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateUserStatus]
    );

    const enableAdmin = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));

            updateUserStatus({ userId: id, status: true })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Admin has been enabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to enable admin",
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

    const editAdmin = useCallback(
        (params) => () => {
            setAdmin(params);
            setOpenModal(true);
        },
        []
    );

    const headCells = [
        {
            field: "full_name",
            headerName: "Name",
            // width: 300,
            flex: 1,
            align: "left",
            headerAlign: "left",
        },
        {
            field: "email",
            headerName: "Email",
            // width: 300,
            flex: 1,
            align: "center",
            headerAlign: "center",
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
            field: "active",
            headerName: "Status",
            // width: 200,
            flex: 1,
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
            type: "actions",
            field: "actions",
            align: "center",
            headerAlign: "center",
            // width: 150,
            flex: 1,
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<EditOutlined color="primary" fontSize="small" />}
                    label="Update Admin"
                    onClick={editAdmin(params.row)}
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
                            >
                                <CachedOutlined color="error" />
                            </Box>
                        }
                        onClick={() => disableAdmin(params.id)}
                        label="Disable"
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
                            >
                                <CachedOutlined color="primary" />
                            </Box>
                        }
                        onClick={() => enableAdmin(params.id)}
                        label="Enable"
                        key={`enable-${params.id}`}
                        showInMenu
                    />
                ),
            ],
        },
    ];

    return (
        <Layout user_role={role} title="Admins" appBarTitle="Admins">
            <Box component="section" className={styles.TopSection}>
                <ModalButton text={"Add Admin"} startIcon={<IoMdAdd size={20} />}>
                    <AddUserForm role={"admin"} onClose={handleModalClose} label={"Admin"} />
                </ModalButton>
            </Box>
            <Box component={"section"}>
                <DataTable title={"Admins"} columns={headCells} rows={adminUsersData} pageSize={10} />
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
                        <EditUserForm onClose={handleModalClose} user={admin} label={"Admin"} />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
