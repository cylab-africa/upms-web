import CloseIcon from "@mui/icons-material/Close";
import {
    Box,
    CircularProgress,
    IconButton,
    Modal,
    Typography,
} from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { BiReset } from "react-icons/bi";
import { CiEdit } from "react-icons/ci";
import { IoMdAdd } from "react-icons/io";
import { TbReload } from "react-icons/tb";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import AddUserForm from "../../../components/UserForm/AddUserForm";
import EditUserForm from "../../../components/UserForm/EditUserForm";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectUsersByRole,
    useGetUsersQuery,
    useUpdateUserStatusMutation,
} from "../../../lib/features/user/userSlice";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Index.module.scss";

export default function EventAdmins() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();
    const [openModal, setOpenModal] = useState(false);
    const [eventAdmin, setEventAdmin] = useState({});

    const { isLoading: isUsersLoading } = useGetUsersQuery();
    const programAdminUsersData = useSelector((state) =>
        selectUsersByRole(state, "event_admin")
    );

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

    const editEventAdmin = useCallback(
        (row) => () => {
            setEventAdmin(row);
            setOpenModal(true);
        },
        []
    );

    const disableEventAdmin = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));

            updateUserStatus({ userId: id, status: false })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: "Program Admin has been disabled",
                        type: "warning",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message:
                            err.data?.message ||
                            "Failed to disable Program Admin",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateUserStatus]
    );

    const enableEventAdmin = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));

            updateUserStatus({ userId: id, status: true })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: "Program Admin has been enabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message:
                            err.data?.message ||
                            "Failed to enable Program Admin",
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
            // width: 250,
            flex: 1,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "email",
            headerName: "Email",
            // width: 300,
            flex: 1,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            // width: 200,
            flex: 1,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "active",
            headerName: "Status",
            // width: 200,
            flex: 1,
            headerAlign: "left",
            align: "left",
            renderCell: (params) => (
                <Box>
                    {loadingUsers[params.id] ? (
                        <CircularProgress size={20} />
                    ) : (
                        <Typography>
                            {params.row.active ? "Active" : "Inactive"}
                        </Typography>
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
            headerAlign: "left",
            align: "left",
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<CiEdit />}
                    label="Edit"
                    onClick={editEventAdmin(params.row)}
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
                                <BiReset size={16} />
                            </Box>
                        }
                        onClick={() => disableEventAdmin(params.id)}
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
                                <TbReload size={16} />
                            </Box>
                        }
                        label="Enable"
                        onClick={() => enableEventAdmin(params.id)}
                        key={`enable-${params.id}`}
                        showInMenu
                    />
                ),
            ],
        },
    ];

    return (
        <Layout
            user_role={role}
            title="Program Admins"
            appBarTitle="Program Admins"
        >
            <Box component="section" className={styles.TopSection}>
                <ModalButton
                    text={"Add Program Admin"}
                    startIcon={<IoMdAdd size={20} />}
                >
                    <AddUserForm role={"event_admin"} label={"Program Admin"} />
                </ModalButton>
            </Box>
            <Box component={"section"}>
                <DataTable
                    title={"Event Admin"}
                    columns={headCells}
                    rows={programAdminUsersData}
                    pageSize={10}
                    getRowClassName={(params) =>
                        params.row.active ? "" : "disabled-row"
                    }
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
                            <CloseIcon />
                        </IconButton>
                    </Box>
                    <Box className="ContentWrapper">
                        <EditUserForm
                            user={eventAdmin}
                            label={"Program Admin"}
                        />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
