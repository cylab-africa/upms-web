import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import {
    Box,
    CircularProgress,
    Divider,
    IconButton,
    Modal,
    Typography,
} from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { BiReset } from "react-icons/bi";
import { IoMdAdd } from "react-icons/io";
import { TbReload } from "react-icons/tb";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import AddParticipantForm from "../../../components/ParticipantForm/AddParticipantForm";
import EditParticipantForm from "../../../components/ParticipantForm/EditParticipantForm";
import EditParticipantVIDForm from "../../../components/ParticipantForm/EditParticipantVIDForm";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectAllParticipants,
    useGetParticipantsQuery,
    useUpdateParticipantStatusMutation,
    useUploadParticipantsMutation,
} from "../../../lib/features/participant/participantSlice";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Index.module.scss";
import { MdOutlineFileUpload } from "react-icons/md";
import FileUploadSection from "../../../components/FileUpload/FileUploadSection";
import { CachedOutlined, EditOutlined } from "@mui/icons-material";
import Button from "../../../components/Button/Button";

export default function Participants() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);
    const [participant, setParticipant] = useState({});
    const [openModal, setOpenModal] = useState(false);

    const {
        isLoading: isParticipantsLoading,
        isError,
        error,
    } = useGetParticipantsQuery();
    const participantsData = useSelector(selectAllParticipants);

    const [loadingUsers, setLoadingUsers] = useState({});

    const [updateParticipantStatus] = useUpdateParticipantStatusMutation();

    const [files, setFiles] = useState({});

    useEffect(() => {
        if (role !== "admin") {
            router.push("/");
            return;
        }

        if (participantsData) {
            setLoading(isParticipantsLoading);
        }

        if (!participantsData || isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch citizens!",
            });
        }
    }, [
        role,
        router,
        participantsData,
        error,
        isError,
        setLoading,
        isParticipantsLoading,
    ]);

    const handleModalClose = () => {
        setOpenModal(false);
    };
    const editParticipant = useCallback(
        (row) => () => {
            setParticipant(row);
            setOpenModal(true);
        },
        []
    );

    const disableParticipant = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));
            updateParticipantStatus({ participantId: id, status: false })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Participant has been disabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message:
                            err.data?.message ||
                            "Failed to disable Participant",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateParticipantStatus]
    );

    const enableParticipant = useCallback(
        (id) => {
            setLoadingUsers((prev) => ({ ...prev, [id]: true }));
            updateParticipantStatus({ participantId: id, status: true })
                .unwrap()
                .then((res) => {
                    NotificationManager.notify({
                        message: res.message || "Participant has been enabled",
                        type: "success",
                    });
                })
                .catch((err) => {
                    NotificationManager.notify({
                        message:
                            err.data?.message || "Failed to enable Participant",
                        type: "error",
                    });
                })
                .finally(() => {
                    setLoadingUsers((prev) => ({ ...prev, [id]: false }));
                });
        },
        [updateParticipantStatus]
    );

    const headCells = [
        { field: "name", headerName: "Name", width: 200 },
        {
            field: "andrewID",
            headerName: "andrewID",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "VID",
            headerName: "VID",
            headerAlign: "center",
            align: "center",
            width: 200,
            renderCell: (params) => {
                const vidEnd = params.row.VID_end;
                return `*******${vidEnd}`;
            },
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "is_active",
            headerName: "Status",
            width: 200,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                // <Typography>
                //     {params.row.is_active ? "Active" : "Inactive"}
                // </Typography>
                <Box>
                    {loadingUsers[params.id] ? (
                        <CircularProgress size={20} />
                    ) : (
                        <Typography>
                            {params.row.is_active ? "Active" : "Inactive"}
                        </Typography>
                    )}
                </Box>
            ),
        },
        {
            headerName: "Actions",
            field: "actions",
            type: "actions",
            width: 80,
            headerAlign: "center",
            align: "center",
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<EditOutlined color="primary" />}
                    label="Update"
                    onClick={editParticipant(params.row)}
                    key={params.id}
                    showInMenu
                />,
                // <GridActionsCellItem
                //     icon={<EditIcon />}
                //     label="Edit VID"
                //     onClick={editVIDParticipant(params.row)}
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
                        onClick={() => disableParticipant(params.id)}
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
                        onClick={() => enableParticipant(params.id)}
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
            title={"Participants"}
            appBarTitle="Participants"
        >
            <Box
                component="section"
                className={styles.TopSection}
                sx={{ gap: 2 }}
            >
                <ModalButton
                    text="Upload Participants"
                    variant="outlined"
                    startIcon={<MdOutlineFileUpload size={20} />}
                >
                    <UploadParticipants onClose={handleModalClose} />
                </ModalButton>
                <ModalButton
                    text={"Add participant"}
                    startIcon={<IoMdAdd size={20} />}
                >
                    <AddParticipantForm
                        onClose={handleModalClose}
                        title={"participants"}
                    />
                </ModalButton>
            </Box>
            <Box component={"section"}>
                <DataTable
                    title={"Participants"}
                    columns={headCells}
                    rows={participantsData}
                    pageSize={10}
                    allowRowSelection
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
                        <EditParticipantForm
                            onClose={handleModalClose}
                            participant={participant}
                        />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}

const UploadParticipants = ({ onClose }) => {
    const [files, setFiles] = useState({});
    const [uploadError, setUploadError] = useState("");
    const [uploadParticipants, { isLoading }] = useUploadParticipantsMutation();

    const handleFileChange = (field, file) => {
        setUploadError("");
        setFiles((prev) => ({
            ...prev,
            [field]: file,
        }));
    };

    const handleUpload = async () => {
        if (!files.citizens) {
            setUploadError("Please select a file to upload");
            return;
        }

        const formData = new FormData();
        formData.append("citizens", files.citizens);

        try {
            const response = await uploadParticipants(formData).unwrap();
            NotificationManager.notify({
                message:
                    response.message || "Participants uploaded successfully",
                type: "success",
            });
            onClose();
        } catch (error) {
            setUploadError(
                error.data?.message || "Failed to upload participants"
            );
            NotificationManager.notify({
                message: error.data?.message || "Failed to upload participants",
                type: "error",
            });
        }
    };

    return (
        <Box>
            <FileUploadSection
                field="citizens"
                label="Upload Participants"
                helperText="Upload a CSV file containing participants data"
                value={files.citizens}
                hasHeader
                onChange={handleFileChange}
                error={uploadError}
            />
            <Divider />
            <Box display="flex" justifyContent="flex-end" mt={2} gap={2}>
                <Button
                    variant="secondary"
                    onClick={onClose}
                    disabled={isLoading}
                >
                    Cancel
                </Button>
                <Button
                    variant="primary"
                    onClick={handleUpload}
                    disabled={isLoading}
                >
                    {isLoading ? "Uploading..." : "Upload"}
                </Button>
            </Box>
        </Box>
    );
};
