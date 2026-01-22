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

export default function ProgramAdmins() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();
    const [openModal, setOpenModal] = useState(false);
    const [programAdmin, setProgramAdmin] = useState({});

    const { isLoading: isUsersLoading } = useGetUsersQuery();
    const programAdminUsersData = useSelector((state) => selectUsersByRole(state, "event_admin"));

    const [loadingUsers, setLoadingUsers] = useState({});

    const [updateUserStatus] = useUpdateUserStatusMutation();

    useEffect(() => {
        if (role !== "admin") {
            router.push("/");
            return;
        }

        setLoading(isUsersLoading);

        if (!programAdminUsersData) {
            NotificationManager.notify({
                message: "Failed to fetch program administrators!",
            });
        }
    }, [role, router, programAdminUsersData, isUsersLoading, setLoading]);

    const handleModalClose = () => {
        setOpenModal(false);
    };

    const editProgramAdmin = useCallback(
        (row) => () => {
            setProgramAdmin(row);
            setOpenModal(true);
        },
        []
    );

    const disableProgramAdmin = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));

            updateUserStatus({ userId: id, status: false })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Program Admin has been disabled",
                        type: "warning",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to disable Program Admin",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateUserStatus]
    );

    const enableProgramAdmin = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));

            updateUserStatus({ userId: id, status: true })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Program Admin has been enabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to enable Program Admin",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateUserStatus]
    );

    const headCells = [
        {
            field: "full_name",
            headerName: "Name",
            // width: 300,
            flex: 1,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "email",
            headerName: "Email",
            // width: 300,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            // width: 300,
            flex: 1,
            headerAlign: "center",
            align: "center",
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
            field: "actions",
            type: "actions",
            // width: 100,
            flex: 1,
            headerAlign: "center",
            align: "center",
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<EditOutlined color="primary" />}
                    label="Update"
                    onClick={editProgramAdmin(params.row)}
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
                        onClick={() => disableProgramAdmin(params.id)}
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
                                key={`enable-${params.id}`}
                            >
                                <CachedOutlined color="primary" />
                            </Box>
                        }
                        label="Enable"
                        onClick={() => enableProgramAdmin(params.id)}
                        key={`enable-${params.id}`}
                        showInMenu
                    />
                ),
            ],
        },
    ];

    return (
        <Layout user_role={role} title="Program Admins" appBarTitle="Program Admins">
            <Box component="section" className={styles.TopSection}>
                <ModalButton text={"Add Program Admin"} startIcon={<IoMdAdd size={20} />}>
                    <AddUserForm onClose={handleModalClose} role={"event_admin"} label={"Program Admin"} />
                </ModalButton>
            </Box>
            <Box component={"section"}>
                <DataTable
                    title={"Event Admin"}
                    columns={headCells}
                    rows={programAdminUsersData}
                    pageSize={10}
                    getRowClassName={(params) => (params.row.active ? "" : "disabled-row")}
                    sx={{
                        ".disabled-row": {
                            backgroundColor: "rgba(0, 0, 0, 0.1)",
                            color: "rgba(0, 0, 0, 0.05)",
                        },
                    }}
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
                        <EditUserForm onClose={handleModalClose} user={programAdmin} label={"Program Admin"} />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
