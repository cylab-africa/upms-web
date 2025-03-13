import CloseIcon from "@mui/icons-material/Close";
import { Box, IconButton, Modal, Typography } from "@mui/material";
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
import {
    selectCurrentAccessToken,
    selectCurrentRole,
} from "../../../lib/features/auth/authSlice";
import {
    selectUsersByRole,
    useGetUsersQuery,
    useUpdateUserStatusMutation,
} from "../../../lib/features/user/userSlice";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Index.module.scss";

export default function Coordinators() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const accessToken = useSelector(selectCurrentAccessToken);

    const { setLoading } = useAppContext();
    const [coordinator, setCoordinator] = useState({});
    const [openModal, setOpenModal] = useState(false);

    const { isError, error, isLoading: isUsersLoading } = useGetUsersQuery();
    const coordinatorUsersData = useSelector((state) =>
        selectUsersByRole(state, "coordinator")
    );

    const [updateUserStatus] = useUpdateUserStatusMutation();

    useEffect(() => {
        if (role !== "event_admin") {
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
            updateUserStatus({ userId: id, status: false })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: "Coordinator has been disabled",
                        type: "warning",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message:
                            err.data?.message ||
                            "Failed to disable coordinator",
                        type: "error",
                    });
                });
        },
        [updateUserStatus]
    );

    const enableCoordinator = useCallback(
        (id) => {
            updateUserStatus({ userId: id, status: true })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: "Coordinator has been enabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message:
                            err.data?.message || "Failed to enable coordinator",
                        type: "error",
                    });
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

            // width: 250
            flex: 1,
        },
        {
            field: "email",
            headerName: "Email",
            // width: 250,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            // width: 200,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "is_active",
            headerName: "Status",
            // width: 200,
            flex: 1,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                <Typography>
                    {params.row.active ? "Active" : "Inactive"}
                </Typography>
            ),
        },
        {
            headerName: "Actions",
            field: "actions",
            type: "actions",
            // width: 150,
            flex: 1,
            headerAlign: "center",
            align: "center",
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<CiEdit />}
                    label="Edit"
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
                                <BiReset size={16} />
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
                                <TbReload size={16} />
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
        <Layout
            user_role={role}
            title={"Coordinators"}
            appBarTitle="Coordinators"
        >
            <Box component="section" className={styles.TopSection}>
                <ModalButton
                    text={"Add Coordinator"}
                    startIcon={<IoMdAdd size={20} />}
                >
                    <AddUserForm
                        onClose={handleModalClose}
                        role={"coordinator"}
                        label={"Coordinator"}
                    />
                </ModalButton>
            </Box>
            {/* <pre>{JSON.stringify(data, null, 4)}</pre> */}
            <Box component={"section"}>
                <DataTable
                    title={"Coordinators"}
                    columns={headCells}
                    rows={coordinatorUsersData}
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
                        <EditUserForm
                            user={coordinator}
                            label={"Coordinator"}
                            onClose={handleModalClose}
                        />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
