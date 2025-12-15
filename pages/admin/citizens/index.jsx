import { CachedOutlined, EditOutlined } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Box, CircularProgress, IconButton, Modal, Typography } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import EditCitizenForm from "../../../components/citizenForm/EditCitizenForm";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectAllCitizens,
    useGetCitizensQuery,
    useUpdateCitizenStatusMutation
} from "../../../lib/features/citizen/citizensApi";
import NotificationManager from "../../../lib/NotificationManager";
import { getStatusColor } from "../../../utils/getStatusColor";

export default function Citizens() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);
    const [citizen, setCitizen] = useState({});
    const [openModal, setOpenModal] = useState(false);

    const { isLoading: isCitizensLoading, isError, error } = useGetCitizensQuery();
    const citizensData = useSelector(selectAllCitizens);

    const [loadingUsers, setLoadingUsers] = useState({});

    const [updateCitizenStatus] = useUpdateCitizenStatusMutation();

    useEffect(() => {
        if (role !== "admin") {
            router.push("/");
            return;
        }

        if (citizensData) {
            setLoading(isCitizensLoading);
        }

        if (!citizensData || isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch citizens!",
            });
        }
    }, [role, router, citizensData, error, isError, setLoading, isCitizensLoading]);

    const handleModalClose = () => {
        setOpenModal(false);
    };
    const editCitizen = useCallback(
        (row) => () => {
            setCitizen(row);
            setOpenModal(true);
        },
        []
    );

    const disableCitizen = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));
            updateCitizenStatus({ citizenId: id, status: false })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Citizen has been disabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to disable Citizen",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateCitizenStatus]
    );

    const enableCitizen = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));
            updateCitizenStatus({ citizenId: id, status: true })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Citizen has been enabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message: err.data?.message || "Failed to enable Citizen",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateCitizenStatus]
    );

    const headCells = [
        // { field: "name", headerName: "Name", width: 200 },
        {
            field: "vid",
            headerName: "VID",
            // width: 200
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "uin",
            headerName: "UIN",
            headerAlign: "center",
            align: "center",
            // width: 200
            flex: 1,
        },
        {
            field: "previous_auth_time",
            headerName: "Previous Auth Time",
            // width: 200
            flex: 1,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (params.row.previous_auth_time ? params.row.previous_auth_time : "N/A"),
        },
        {
            field: "is_active",
            headerName: "Status",
            // width: 200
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
                                backgroundColor: getStatusColor(params.row.is_active ? "active" : "inactive").bg,
                                border: `1px solid ${getStatusColor(params.row.is_active ? "active" : "inactive").border}`,
                            }}
                        >
                            <Typography
                                variant="caption"
                                sx={{
                                    color: getStatusColor(params.row.is_active ? "active" : "inactive").text,
                                    fontWeight: 600,
                                }}
                            >
                                {params.row.is_active ? "Active" : "Inactive"}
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
            // width: 80,
            flex: 1,
            headerAlign: "center",
            align: "center",
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<EditOutlined color="primary" />}
                    label="Update"
                    onClick={editCitizen(params.row)}
                    key={params.id}
                    showInMenu
                />,
                // <GridActionsCellItem
                //     icon={<EditIcon />}
                //     label="Edit VID"
                //     onClick={editVIDCitizen(params.row)}
                //     key={params.id}
                //     showInMenu
                // />,
                params.row.is_active ? (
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
                        label="Disable"
                        onClick={() => disableCitizen(params.id)}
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
                                <CachedOutlined color="primary" />
                            </Box>
                        }
                        label="Enable"
                        onClick={() => enableCitizen(params.id)}
                        key={params.id}
                        showInMenu
                    />
                ),
            ],
        },
    ];

    return (
        <Layout user_role={role} title={"Citizens"} appBarTitle="Citizens">
            {/* <Box
                component="section"
                className={styles.TopSection}
                sx={{ gap: 2 }}
            >
                <ModalButton
                    text="Upload Citizens"
                    variant="outlined"
                    startIcon={<MdOutlineFileUpload size={20} />}
                >
                    <UploadCitizens onClose={handleModalClose} />
                </ModalButton>
                <ModalButton
                    text={"Add Citizen"}
                    startIcon={<IoMdAdd size={20} />}
                >
                    <AddCitizenForm
                        onClose={handleModalClose}
                        title={"Citizen"}
                    />
                </ModalButton>
            </Box> */}
            <Box component={"section"}>
                <DataTable
                    title={"Citizens"}
                    columns={headCells}
                    rows={citizensData}
                    pageSize={10}
                    // allowRowSelection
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
                        <EditCitizenForm onClose={handleModalClose} citizen={citizen} />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
