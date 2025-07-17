import { CachedOutlined, EditOutlined } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Box, Button, CircularProgress, Divider, IconButton, Modal, Typography } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { IoMdAdd } from "react-icons/io";
import { MdOutlineFileUpload } from "react-icons/md";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import FileUploadSection from "../../../components/FileUpload/FileUploadSection";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import AddCitizenForm from "../../../components/citizenForm/AddCitizenForm";
import EditCitizenForm from "../../../components/citizenForm/EditCitizenForm";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectAllCitizens,
    useGetCitizensQuery,
    useUpdateCitizenStatusMutation,
    useUploadCitizensMutation,
} from "../../../lib/features/citizen/citizenSlice";
import NotificationManager from "../../../lib/NotificationManager";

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
                                px: 2,
                                py: 0.5,
                                borderRadius: 1,
                                backgroundColor: params.row.is_active ? "primary.light" : "error.light",
                                fontWeight: 500,
                                fontSize: "0.875rem",
                                minWidth: 80,
                                justifyContent: "center",
                                color: "primary.contrastText",
                            }}
                        >
                            {params.row.is_active ? "Active" : "Inactive"}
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
            {/* <pre>{JSON.stringify(citizensData, null, 4)}</pre> */}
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

const UploadCitizens = ({ onClose }) => {
    const [files, setFiles] = useState({});
    const [uploadError, setUploadError] = useState("");
    const [uploadCitizens, { isLoading }] = useUploadCitizensMutation();

    const handleFileChange = (field, file) => {
        setUploadError("");
        setFiles((prev) => ({
            ...prev,
            [field]: file,
        }));
    };

    const handleUpload = async () => {
        if (!files.fileCitizens) {
            setUploadError("Please select a file to upload");
            return;
        }

        const formData = new FormData();
        formData.append("fileCitizens", files.fileCitizens);

        try {
            const response = await uploadCitizens(formData).unwrap();
            NotificationManager.notify({
                message: response.message || "Citizens uploaded successfully",
                type: "success",
            });
            onClose();
        } catch (error) {
            setUploadError(error.data?.message || "Failed to upload citizens");
            NotificationManager.notify({
                message: error.data?.message || "Failed to upload citizens",
                type: "error",
            });
        }
    };

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Upload Citizens
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <FileUploadSection
                field="fileCitizens"
                label="Upload Citizens"
                helperText="Upload a CSV file containing citizens data"
                value={files.fileCitizens}
                onChange={handleFileChange}
                error={uploadError}
            />
            <Box display="flex" justifyContent="flex-end" mt={5} gap={2}>
                <Button variant="secondary" onClick={onClose} disabled={isLoading}>
                    Cancel
                </Button>
                <Button variant="contained" onClick={handleUpload} disabled={isLoading}>
                    {isLoading ? "Uploading..." : "Upload"}
                </Button>
            </Box>
        </Box>
    );
};
