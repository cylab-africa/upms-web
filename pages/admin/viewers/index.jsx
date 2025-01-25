import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import {
    Box,
    Modal,
    IconButton,
    Typography,
    Divider,
    CircularProgress,
} from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Index.module.scss";
import DataTable from "../../../components/DataTable/DataTable";
import { GridActionsCellItem } from "@mui/x-data-grid";
import CloseIcon from "@mui/icons-material/Close";
import { useAppContext } from "../../../context/AppContext";
import AddUserForm from "../../../components/UserForm/AddUserForm";
import EditUserForm from "../../../components/UserForm/EditUserForm";
import NotificationManager from "../../../lib/NotificationManager";
import { IoMdAdd } from "react-icons/io";
import { TbReload } from "react-icons/tb";
import { BiReset } from "react-icons/bi";
import { CiEdit } from "react-icons/ci";
import {
    selectUsersByRole,
    useGetUsersQuery,
    useUpdateUserStatusMutation,
} from "../../../lib/features/user/userSlice";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";

export default function Viewers() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();
    const [viewer, setViewer] = useState({});
    const [openModal, setOpenModal] = useState(false);

    const { isError, error, isLoading: isUsersLoading } = useGetUsersQuery();
    const viewerUsersData = useSelector((state) =>
        selectUsersByRole(state, "viewer")
    );

    const [loadingUsers, setLoadingUsers] = useState({});
    const [updateUserStatus] = useUpdateUserStatusMutation();

    useEffect(() => {
        if (role !== "admin") {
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

    const handleModalClose = () => {
        setOpenModal(false);
    };

    const editViewer = useCallback(
        (row) => () => {
            setViewer(row);
            setOpenModal(true);
        },
        []
    );

    const disableViewer = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));
            updateUserStatus({ userId: id, status: false })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: "Viewer has been disabled",
                        type: "warning",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message:
                            err.data?.message || "Failed to disable Viewer",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateUserStatus]
    );

    const enableViewer = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));
            updateUserStatus({ userId: id, status: true })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: "Viewer has been enabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to enable Viewer",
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
        { field: "full_name", headerName: "Name", flex: 1 },
        {
            field: "email",
            headerName: "Email",
            flex: 1,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            flex: 1,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "active",
            headerName: "Status",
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
            flex: 1,
            headerAlign: "left",
            align: "left",
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<CiEdit />}
                    label="Edit"
                    onClick={editViewer(params.row)}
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
                                <BiReset size={16} />
                            </Box>
                        }
                        onClick={() => disableViewer(params.id)}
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
                                <TbReload size={16} />
                            </Box>
                        }
                        label="Enable"
                        onClick={() => enableViewer(params.id)}
                        key={params.id}
                        showInMenu
                    />
                ),
            ],
        },
    ];

    return (
        <Layout user_role={role} title={"Viewers"} appBarTitle="Viewers">
            <Box component="section" className={styles.TopSection}>
                <ModalButton
                    text={"Add viewer"}
                    startIcon={<IoMdAdd size={20} />}
                >
                    <AddUserForm role={"viewer"} label={"Viewer"} />
                </ModalButton>
            </Box>
            <Box component={"section"}>
                {/* <Divider sx={{ mb: 1 }} /> */}
                <DataTable
                    title={"Viewers"}
                    columns={headCells}
                    rows={viewerUsersData}
                    pageSize={10}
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
                        <EditUserForm user={viewer} label={"Viewer"} />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
