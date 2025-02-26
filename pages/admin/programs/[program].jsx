import {
    Close as CloseIcon,
    FileUpload,
    InfoOutlined,
} from "@mui/icons-material";
import {
    Box,
    Button,
    Divider,
    IconButton,
    LinearProgress,
    Modal,
    Skeleton,
    Tooltip,
    Typography,
} from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { BsEye } from "react-icons/bs";
import { FaFingerprint } from "react-icons/fa";
import { IoMdAdd } from "react-icons/io";
import { SiAuthelia } from "react-icons/si";
import { useSelector } from "react-redux";
import AddBeneficiaryForm from "../../../components/AddBeneficiaryForm/AddBeneficiaryForm";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import AttendeeDrawer from "../../../components/Program/AttendeeDrawer";
import ProgramDetailsModal from "../../../components/Program/ProgramDetailsModal";
import UploadMissingFilesModal from "../../../components/Program/UploadMissingFilesModal";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectProgramById,
    useGetProgramBeneficiariesQuery,
    useGetProgramsQuery,
    useManuallyAuthenticateBeneficiaryMutation,
} from "../../../lib/features/program/programSlice";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Event.module.scss";

export default function ProgramDetails() {
    const router = useRouter();
    const { isLoading, setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);
    const programId = router.query.program;
    // const [programId, setProgramId] = useState(router.query?.program);
    const [mosip_secrets, setMosipSecrets] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [openManualModal, setOpenManualModal] = useState(false);
    const [activeUser, setActiveUser] = useState({});

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState();

    const { isLoading: isProgramLoading } = useGetProgramsQuery();
    const program = useSelector((state) => selectProgramById(state, programId));

    const {
        data: programAttendeesData,
        isError,
        error,
        isLoading: isProgramAttendeesDataLoading,
    } = useGetProgramBeneficiariesQuery({ id: programId });
    const programAttendees = programAttendeesData?.entities
        ? Object.values(programAttendeesData.entities)
        : [];

    const [
        manuallyAuthenticateBeneficiary,
        { isLoading: isAttendeeManuallyAuth },
    ] = useManuallyAuthenticateBeneficiaryMutation();

    // Check if any files are missing
    const hasMissingFiles =
        program &&
        (!program.integrators?.length ||
            !program.coordinators?.length ||
            !program.products?.length ||
            !program.beneficiaries?.length);

    useEffect(() => {
        if (role !== "admin") {
            router.push("/");
            return;
        }

        setOpenModal(false);
        setOpenManualModal(false);

        if (programId && !program?.length) {
            setLoading(isProgramLoading);
        }
        if (isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch Attendees!",
                type: "error",
            });
        }
    }, [
        role,
        router,
        program,
        isError,
        error,
        programId,
        setLoading,
        isProgramLoading,
    ]);

    const handleDrawerClose = () => {
        setSelectedRow(null);
        setIsDrawerOpen(false);
    };

    const handleViewClick = (row) => {
        setSelectedRow(row);
        setIsDrawerOpen(true);
    };

    const authenticateUser = (params) => {
        return () => {
            setActiveUser(params.row);
            handleModalOpen();
        };
    };

    const manuallyAuthenticateUser = (params) => {
        return () => {
            setActiveUser(params.row);
            handleManualModalOpen();
        };
    };

    const handleModalOpen = () => setOpenModal(true);
    const handleModalClose = (event, reason) => {
        if (reason !== "backdropClick") {
            setOpenModal(false);
        }
    };

    const handleManualModalOpen = () => setOpenManualModal(true);
    const handleManualModalClose = (event, reason) => {
        if (reason !== "backdropClick") {
            setOpenManualModal(false);
        }
    };

    const handleButtonClick = async (user) => {
        try {
            const result = await manuallyAuthenticateBeneficiary({
                programId: programId,
                userId: user._id,
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "Authentication successful!",
                type: "success",
            });
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error authenticating user!",
                type: "error",
            });
        }
    };

    const headCells = [
        // {
        //     field: "name",
        //     headerName: "Name",
        //     width: 300,
        //     headerAlign: "left",
        //     align: "left",
        //     renderCell: (params) => params.row.metadata?.beneficiaryName,
        // },
        {
            field: "vid",
            headerName: "VID",
            width: 200,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (params.row.vid ? params.row.vid : "-"),
        },
        {
            field: "uin_end",
            headerName: "UIN",
            width: 250,
            align: "center",
            headerAlign: "center",
            valueGetter: (params) => "********" + params.row.uin.slice(-3),
        },
        {
            field: "biometric_auth",
            width: 250,
            type: "actions",
            headerName: "Biometric Auth",
            headerAlign: "center",
            align: "center",
            getActions: (params) => {
                const isBiometricallyAuthenticated =
                    params.row.is_authenticated;

                if (isBiometricallyAuthenticated) {
                    return [
                        <Tooltip
                            title="Authentication with MOSIP"
                            key={params.id}
                        >
                            <GridActionsCellItem
                                icon={<FaFingerprint size={24} />}
                                label="Authenticate"
                                key={params.id}
                                disabled
                            />
                        </Tooltip>,
                    ];
                } else {
                    return [
                        <Tooltip
                            title="Authentication with MOSIP"
                            key={params.id}
                        >
                            <GridActionsCellItem
                                icon={<FaFingerprint size={24} color="#555" />}
                                label="Authenticate"
                                key={params.id}
                                onClick={authenticateUser(params)}
                            />
                        </Tooltip>,
                    ];
                }
            },
        },
        {
            field: "manual_auth",
            width: 250,
            type: "actions",
            headerName: "Manual Auth",
            headerAlign: "center",
            align: "center",
            getActions: (params) => {
                const isManuallyAuthenticated = params.row.is_authenticated;

                if (isManuallyAuthenticated) {
                    return [
                        <Tooltip title="Manual Authentication" key={params.id}>
                            <GridActionsCellItem
                                icon={<SiAuthelia size={24} />}
                                label="Manual Authentication"
                                key={params.id}
                                disabled
                            />
                        </Tooltip>,
                    ];
                } else {
                    return [
                        <Tooltip title="Manual Authentication" key={params.id}>
                            <GridActionsCellItem
                                icon={<SiAuthelia size={24} color="#555" />}
                                label="Manual Authentication"
                                key={params.id}
                                onClick={manuallyAuthenticateUser(params)}
                            />
                        </Tooltip>,
                    ];
                }
            },
        },
        {
            headerName: "Actions",
            field: "actions",
            type: "actions",
            headerAlign: "center",
            align: "center",
            width: 100,
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<BsEye />}
                    label="View More"
                    onClick={() => {
                        handleViewClick(params.row);
                    }}
                    key={params.id}
                    showInMenu
                />,
            ],
        },
    ];

    return (
        <Layout
            user_role={role}
            appBarTitle={
                (program?.name?.length > 40
                    ? `${program?.name.slice(0, 40) + "..."}`
                    : program?.name) || "Program Details"
            }
            title={program?.name}
        >
            <Box
                display={"flex"}
                alignItems={"center"}
                mb={2}
                justifyContent={"space-between"}
            >
                <ModalButton
                    variant={"outlined"}
                    text="View Details"
                    width={"720px"}
                    startIcon={<InfoOutlined size={20} />}
                >
                    <ProgramDetailsModal
                        eventDetails={program}
                        attendees={programAttendees}
                    />
                </ModalButton>
                <Box display="flex" gap={2}>
                    {hasMissingFiles && (
                        <ModalButton
                            variant={"outlined"}
                            text="Upload missing files"
                            startIcon={<FileUpload size={20} />}
                        >
                            <UploadMissingFilesModal
                                title="Upload missing files"
                                program={program}
                            />
                        </ModalButton>
                    )}
                    <ModalButton
                        text="Add Beneficiary"
                        startIcon={<IoMdAdd size={20} />}
                        width={"550px"}
                    >
                        <AddBeneficiaryForm
                            title="Beneficiary"
                            programId={programId}
                            program={program}
                        />
                    </ModalButton>
                </Box>
            </Box>

            {/* <pre>{JSON.stringify(program.products, null, 4)}</pre> */}

            <Box>
                {programAttendees ? (
                    <DataTable
                        title={"Program Attendees"}
                        columns={headCells}
                        rows={programAttendees || []}
                        pageSize={10}
                        height={"70vh"}
                    />
                ) : (
                    <Skeleton
                        animation="pulse"
                        variant="rectangular"
                        width={"100%"}
                        height={"40vh"}
                    />
                )}
            </Box>

            <AttendeeDrawer
                isDrawerOpen={isDrawerOpen}
                handleDrawerClose={handleDrawerClose}
                selectedRow={selectedRow}
                program={program}
                // handleEditSubsidy={handleEditSubsidy}
                isLoading={isProgramAttendeesDataLoading}
            />
            <Modal
                open={openModal}
                onClose={handleModalClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
                sx={{ minWidth: "300px" }}
            >
                <Box className={styles.Modal}>
                    <Box className={styles.CloseButton}>
                        <IconButton onClick={handleModalClose}>
                            <CloseIcon sx={{ color: "white" }} />
                        </IconButton>
                    </Box>
                    <Box className={styles.ContentWrapper}>
                        <iframe
                            width="600px"
                            height="500px"
                            src={`${defaultConfig.middlewareUrl}${activeUser.VID}/${mosip_secrets}?callback=${defaultConfig.mosipCallbackUrl}&userId=${activeUser?._id}&eventId=${programId}`}
                            title="MOSIP Middleware"
                        ></iframe>
                    </Box>
                </Box>
            </Modal>

            {/* Manual Auth */}
            <Modal
                open={openManualModal}
                onClose={handleManualModalClose}
                aria-labelledby="manual-auth-modal"
                aria-describedby="manual-auth-description"
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <Box className={styles.Modal}>
                    {/* Header Section */}
                    <Box className={styles.CloseButton}>
                        <IconButton onClick={handleManualModalClose}>
                            <CloseIcon sx={{ color: "#fff" }} />
                        </IconButton>
                    </Box>

                    <Box p={3}>
                        <Box
                            display="flex"
                            gap={2}
                            // justifyContent=" center"
                            alignItems={"center"}
                            mb={2}
                        >
                            <SiAuthelia size={40} color="#009647" />
                            <Typography
                                variant="h6"
                                component="div"
                                gutterBottom
                                sx={{ fontWeight: 500 }}
                            >
                                Manual Authentication
                            </Typography>
                        </Box>

                        <Typography
                            variant="body1"
                            color="text.secondary"
                            sx={{ mb: 3 }}
                        >
                            Would you like to authenticate{" "}
                            <Typography
                                component="span"
                                color="text.primary"
                                fontWeight="500"
                            >
                                {activeUser?.metadata?.beneficiaryName}
                            </Typography>{" "}
                            manually?
                        </Typography>

                        <Divider sx={{ my: 2 }} />

                        <Box
                            sx={{
                                display: "flex",
                                gap: 2,
                                justifyContent: "flex-end",
                                mt: 3,
                            }}
                        >
                            <Button
                                variant="outlined"
                                onClick={handleManualModalClose}
                                sx={{ minWidth: 100 }}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                disabled={isAttendeeManuallyAuth}
                                onClick={() => handleButtonClick(activeUser)}
                                sx={{
                                    minWidth: 100,
                                    bgcolor: "success.main",
                                    "&:hover": {
                                        bgcolor: "success.dark",
                                    },
                                }}
                            >
                                Authenticate
                            </Button>
                        </Box>

                        {/* Loading Progress */}
                        {isLoading && (
                            <Box sx={{ mt: 2 }}>
                                <LinearProgress
                                    sx={{
                                        width: "100%",
                                        height: "4px",
                                        borderRadius: "2px",
                                    }}
                                />
                            </Box>
                        )}
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
