import { Close as CloseIcon, FileUpload, InfoOutlined } from "@mui/icons-material";
import {
    Box,
    Button,
    CircularProgress,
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
import ModalButton from "../../../components/ui/ModalButton";
import AttendeeDrawer from "../../../components/Program/AttendeeDrawer";
import ProgramDetailsModal from "../../../components/Program/ProgramDetailsModal";
import UploadMissingFilesModal from "../../../components/Program/UploadMissingFilesModal";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentAccessToken, selectCurrentRole } from "../../../lib/features/auth/authSlice";
import { useGetMosipSecretsQuery } from "../../../lib/features/mosip/mosipApi";
import {
    selectProgramById,
    useGetProgramBeneficiariesQuery,
    useGetProgramsQuery,
    useManuallyAuthenticateBeneficiaryMutation,
    useUpdateBeneficiarySubsidyMutation,
} from "../../../lib/features/program/programApi";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Event.module.scss";
import Image from "next/image";

export default function ProgramDetails() {
    const router = useRouter();
    const { isLoading, setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);
    const accessToken = useSelector(selectCurrentAccessToken);

    const programId = router.query.program;

    const [openModal, setOpenModal] = useState(false);
    const [openManualModal, setOpenManualModal] = useState(false);
    const [activeUser, setActiveUser] = useState({});

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState();
    const [modifiedSubsidies, setModifiedSubsidies] = useState([]);

    const { isLoading: isProgramLoading } = useGetProgramsQuery();
    const { data: mosipSecret } = useGetMosipSecretsQuery();

    const program = useSelector((state) => selectProgramById(state, programId));
    const [updateBeneficiarySubsidy, { isLoading: isBeneficiaryUpdating }] = useUpdateBeneficiarySubsidyMutation();

    const skipCondition = !programId || !accessToken;

    const {
        data: beneficiariesData,
        isError,
        error,
    } = useGetProgramBeneficiariesQuery({ id: programId }, { skip: skipCondition });
    const beneficiaries = beneficiariesData?.entities ? Object.values(beneficiariesData.entities) : [];

    const [manuallyAuthenticateBeneficiary, { isLoading: isAttendeeManuallyAuth }] =
        useManuallyAuthenticateBeneficiaryMutation();

    // Check if any files are missing
    const hasMissingFiles =
        program &&
        (!program.integrators?.length ||
            !program.coordinators?.length ||
            !program.products?.length ||
            beneficiaries.length === 0);

    useEffect(() => {
        setOpenModal(false);
        setOpenManualModal(false);

        if (programId && !program?.length) {
            setLoading(isProgramLoading);
        }
        if (isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch Beneficiaries!",
                type: "error",
            });
        }
    }, [program, isError, error, programId, setLoading, isProgramLoading]);

    useEffect(() => {
        if (role !== "event_admin") {
            router.push("/");
            return;
        }
    }, [role, router]);

    const entireAuthState = useSelector((state) => state.auth);
    console.log("Entire auth state:", entireAuthState);

    const handleDrawerClose = () => {
        setSelectedRow(null);
        setIsDrawerOpen(false);

        setSelectedRow(null);
        setModifiedSubsidies([]);
    };

    const handleViewClick = (row) => {
        setSelectedRow(row);
        setIsDrawerOpen(true);
        setModifiedSubsidies([...row.subsidies]);
    };

    const handleEditSubsidy = async (subsidyId, field, value) => {
        try {
            // Create the updated subsidies array
            const updatedSubsidies = selectedRow.subsidies.map((subsidy) => {
                if (subsidy._id === subsidyId) {
                    return { ...subsidy, [field]: value };
                }
                return subsidy;
            });

            // Call the API endpoint directly
            const result = await updateBeneficiarySubsidy({
                id: program._id,
                body: {
                    programId: program._id,
                    uin: selectedRow.uin,
                    vid: selectedRow.vid || "",
                    subsidies: updatedSubsidies.map((subsidy) => ({
                        item: {
                            code: subsidy.item.code,
                            name: subsidy.item.name,
                        },
                        percentage: subsidy.percentage,
                    })),
                },
            }).unwrap();

            // Update the selectedRow state with the new subsidies
            setSelectedRow((prev) => ({
                ...prev,
                subsidies: updatedSubsidies,
            }));

            // Show success notification
            NotificationManager.notify({
                message: result.message || "Beneficiary subsidies updated successfully!",
                type: "success",
            });
        } catch (error) {
            // Show error notification
            NotificationManager.notify({
                message: error?.data?.message || "Error updating beneficiary subsidies!",
                type: "error",
            });
        }
    };

    const handleAddSubsidy = (newProduct) => {
        // Find the product details from program.products
        const productDetails = program.products.find((product) => product.code === newProduct.productCode);

        if (!productDetails) return;

        // Create a new subsidy object
        const newSubsidy = {
            _id: `temp_${Date.now()}`, // Temporary ID until saved to backend
            percentage: Number(newProduct.discount),
            item: {
                code: productDetails.code,
                name: productDetails.name,
            },
        };

        setModifiedSubsidies([...modifiedSubsidies, newSubsidy]);
    };

    const handleRemoveSubsidy = async (subsidyId) => {
        try {
            // Remove the subsidy from the selectedRow state
            const updatedSubsidies = selectedRow.subsidies.filter((subsidy) => subsidy._id !== subsidyId);

            // Call the API endpoint to persist the change
            const result = await updateBeneficiarySubsidy({
                id: program._id,
                body: {
                    programId: program._id,
                    uin: selectedRow.uin,
                    vid: selectedRow.vid || "",
                    subsidies: updatedSubsidies.map((subsidy) => ({
                        item: {
                            code: subsidy.item.code,
                            name: subsidy.item.name,
                        },
                        percentage: subsidy.percentage,
                    })),
                },
            }).unwrap();

            // Update the selectedRow state with the new subsidies
            setSelectedRow((prev) => ({
                ...prev,
                subsidies: updatedSubsidies,
            }));

            // Show success notification
            NotificationManager.notify({
                message: result.message || "Participant subsidy removed successfully!",
                type: "success",
            });
        } catch (error) {
            // Show error notification
            NotificationManager.notify({
                message: error?.data?.message || "Error removing participant subsidy!",
                type: "error",
            });
        }
    };

    const handleSaveChanges = async () => {
        try {
            const formattedSubsidies = modifiedSubsidies.map((subsidy) => ({
                item: {
                    code: subsidy.item.code,
                    name: subsidy.item.name,
                },
                percentage: subsidy.percentage, // Ensure this is the updated value
            }));

            const requestBody = {
                programId: programId,
                uin: selectedRow.uin,
                vid: selectedRow.vid || "",
                subsidies: formattedSubsidies,
            };

            const result = await updateBeneficiarySubsidy({
                id: programId,
                body: requestBody,
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "Beneficiary subsidies updated successfully!",
                type: "success",
            });

            handleDrawerClose();
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error updating beneficiary subsidies!",
                type: "error",
            });
        }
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
                uin: user.uin,
            }).unwrap();
            handleManualModalClose();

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
        {
            field: "fullName",
            headerName: "Full Name",
            flex: 1.5,
            headerAlign: "left",
            align: "left",
            renderCell: (params) => (params.row.fullName ? params.row.fullName : "-"),
        },
        {
            field: "email",
            headerName: "Email",
            flex: 1.2,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (params.row.email ? params.row.email : "-"),
        },
        // {
        //     field: "phoneNumber",
        //     headerName: "Phone",
        //     flex: 1,
        //     headerAlign: "center",
        //     align: "center",
        //     renderCell: (params) => (params.row.phoneNumber ? params.row.phoneNumber : "-"),
        // },
        // {
        //     field: "school",
        //     headerName: "School",
        //     flex: 1,
        //     headerAlign: "center",
        //     align: "center",
        //     renderCell: (params) => (params.row.school ? params.row.school : "-"),
        // },
        // {
        //     field: "gender",
        //     headerName: "Gender",
        //     flex: 0.8,
        //     headerAlign: "center",
        //     align: "center",
        //     renderCell: (params) => (params.row.gender ? params.row.gender : "-"),
        // },
        // {
        //     field: "imageUrl",
        //     headerName: "Image",
        //     flex: 0.8,
        //     headerAlign: "center",
        //     align: "center",
        //     renderCell: (params) =>
        //         params.row.imageUrl ? (
        //             <Image
        //                 src={params.row.imageUrl}
        //                 alt="Profile"
        //                 width={40}
        //                 height={40}
        //                 style={{ borderRadius: '50%', objectFit: 'cover' }}
        //             />
        //         ) : "-"
        // },
        {
            field: "vid",
            headerName: "VID",
            flex: 0.8,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (params.row.vid ? params.row.vid : "-"),
        },
        {
            field: "uin",
            headerName: "UIN",
            flex: 1,
            align: "center",
            headerAlign: "center",
        },
        {
            field: "biometric_auth",
            flex: 1,
            type: "actions",
            headerName: "Biometric Auth",
            headerAlign: "center",
            align: "center",
            getActions: (params) => {
                const isBiometricallyAuthenticated = params.row.is_authenticated;

                if (isBiometricallyAuthenticated) {
                    return [
                        <Tooltip title="Authentication with MOSIP" key={params.id}>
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
                        <Tooltip title="Authentication with MOSIP" key={params.id}>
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
            flex: 1,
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
            flex: 1,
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

    const currentRole = role || "event_admin";

    return (
        <Layout
            user_role={currentRole}
            appBarTitle={
                (program?.name?.length > 40 ? `${program?.name.slice(0, 40) + "..."}` : program?.name) ||
                "Program Details"
            }
            title={program?.name}
        >
            <Box display={"flex"} alignItems={"center"} mb={2} justifyContent={"space-between"}>
                <ModalButton
                    variant={"outlined"}
                    text="Manage Program"
                    width={"720px"}
                    startIcon={<InfoOutlined size={20} />}
                >
                    <ProgramDetailsModal eventDetails={program} attendees={beneficiaries} />
                </ModalButton>
                <Box display="flex" gap={2}>
                    {/* {hasMissingFiles && (
                        <ModalButton
                            width={600}
                            variant={"outlined"}
                            text="Upload missing files"
                            startIcon={<FileUpload size={20} />}
                        >
                            <UploadMissingFilesModal
                                title="Upload missing files"
                                program={program}
                                beneficiariesData={beneficiaries}
                            />
                        </ModalButton>
                    )} */}
                    <ModalButton text="Add Participant" startIcon={<IoMdAdd size={20} />}>
                        <AddBeneficiaryForm title="Participant" programId={programId} program={program} />
                    </ModalButton>
                </Box>
            </Box>

            <Box>
                {beneficiaries ? (
                    <DataTable
                        title={"Program Attendees"}
                        columns={headCells}
                        rows={beneficiaries || []}
                        pageSize={10}
                        height={"70vh"}
                    />
                ) : (
                    <Skeleton animation="pulse" variant="rectangular" width={"100%"} height={"40vh"} />
                )}
            </Box>
            <AttendeeDrawer
                isDrawerOpen={isDrawerOpen}
                handleDrawerClose={handleDrawerClose}
                selectedRow={selectedRow}
                program={program}
                handleEditSubsidy={handleEditSubsidy}
                handleAddSubsidy={handleAddSubsidy}
                handleRemoveSubsidy={handleRemoveSubsidy}
                handleSaveChanges={handleSaveChanges}
                isLoading={isBeneficiaryUpdating}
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
                            src={`${defaultConfig.middlewareUrl}${
                                activeUser.uin
                            }/${mosipSecret}?callback=${encodeURIComponent(defaultConfig.mosipCallbackUrl)}&userId=${
                                activeUser?._id
                            }&eventId=${programId}`}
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
                <Box
                    sx={{
                        position: "relative",
                        width: "90%",
                        maxWidth: 500,
                        bgcolor: "background.paper",
                        borderRadius: 3,
                        boxShadow: 24,
                        overflow: "hidden",
                    }}
                >
                    {/* Header Section with Gradient */}
                    <Box
                        sx={{
                            background: "linear-gradient(135deg, #009647 0%, #00b359 100%)",
                            color: "white",
                            p: 3,
                            position: "relative",
                        }}
                    >
                        <IconButton
                            onClick={handleManualModalClose}
                            sx={{
                                position: "absolute",
                                top: 8,
                                right: 8,
                                color: "white",
                                "&:hover": {
                                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                                },
                            }}
                        >
                            <CloseIcon />
                        </IconButton>

                        <Box display="flex" alignItems="center" gap={2}>
                            <Box
                                sx={{
                                    p: 1.5,
                                    borderRadius: "50%",
                                    backgroundColor: "rgba(255, 255, 255, 0.15)",
                                    backdropFilter: "blur(10px)",
                                }}
                            >
                                <SiAuthelia size={32} color="white" />
                            </Box>
                            <Box>
                                <Typography variant="h5" component="div" sx={{ fontWeight: 600, mb: 0.5 }}>
                                    Manual Authentication
                                </Typography>
                                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                    Verify participant identity
                                </Typography>
                            </Box>
                        </Box>
                    </Box>

                    {/* Content Section */}
                    <Box p={4}>
                        {/* User Profile Section */}
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 3,
                                p: 3,
                                backgroundColor: "grey.50",
                                borderRadius: 2,
                                mb: 3,
                                border: "1px solid",
                                borderColor: "grey.200",
                            }}
                        >
                            {/* User Avatar/Image */}
                            <Box
                                sx={{
                                    position: "relative",
                                    flexShrink: 0,
                                }}
                            >
                                {activeUser?.imageUrl ? (
                                    <Box
                                        sx={{
                                            width: 80,
                                            height: 80,
                                            borderRadius: "50%",
                                            overflow: "hidden",
                                            border: "3px solid",
                                            borderColor: "primary.main",
                                            boxShadow: 3,
                                        }}
                                    >
                                        <Image
                                            src={activeUser.imageUrl}
                                            alt="Participant Profile"
                                            width={80}
                                            height={80}
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                            }}
                                        />
                                    </Box>
                                ) : (
                                    <Box
                                        sx={{
                                            width: 80,
                                            height: 80,
                                            borderRadius: "50%",
                                            backgroundColor: "primary.main",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            border: "3px solid",
                                            borderColor: "primary.light",
                                            boxShadow: 3,
                                        }}
                                    >
                                        <Typography
                                            variant="h3"
                                            sx={{
                                                color: "white",
                                                fontWeight: 600,
                                            }}
                                        >
                                            {(activeUser?.fullName ||
                                                activeUser?.metadata?.beneficiaryName ||
                                                "?")[0]?.toUpperCase()}
                                        </Typography>
                                    </Box>
                                )}

                                {/* Online Status Indicator */}
                                <Box
                                    sx={{
                                        position: "absolute",
                                        bottom: 4,
                                        right: 4,
                                        width: 16,
                                        height: 16,
                                        borderRadius: "50%",
                                        backgroundColor: "success.main",
                                        border: "2px solid white",
                                    }}
                                />
                            </Box>

                            {/* User Details */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography
                                    variant="h6"
                                    sx={{
                                        fontWeight: 600,
                                        mb: 0.5,
                                        color: "text.primary",
                                    }}
                                >
                                    {activeUser?.fullName ||
                                        activeUser?.metadata?.beneficiaryName ||
                                        "Unknown Participant"}
                                </Typography>

                                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                                    {activeUser?.email && (
                                        <Typography variant="body2" color="text.secondary">
                                            📧 {activeUser.email}
                                        </Typography>
                                    )}
                                    {activeUser?.phoneNumber && (
                                        <Typography variant="body2" color="text.secondary">
                                            📱 {activeUser.phoneNumber}
                                        </Typography>
                                    )}
                                    {activeUser?.uin && (
                                        <Typography variant="body2" color="text.secondary">
                                            🆔 UIN: {activeUser.uin}
                                        </Typography>
                                    )}
                                    {activeUser?.vid && (
                                        <Typography variant="body2" color="text.secondary">
                                            🔢 VID: {activeUser.vid}
                                        </Typography>
                                    )}
                                </Box>
                            </Box>
                        </Box>

                        {/* Authentication Confirmation */}
                        <Box
                            sx={{
                                textAlign: "center",
                                mb: 4,
                            }}
                        >
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                                You are about to manually authenticate{" "}
                                <Typography component="span" color="primary.main" fontWeight="600">
                                    {activeUser?.fullName ||
                                        activeUser?.metadata?.beneficiaryName ||
                                        "this participant"}
                                </Typography>
                                . This action will mark them as verified for program access.
                            </Typography>

                            {/* Warning Notice */}
                            <Box
                                sx={{
                                    p: 2,
                                    backgroundColor: "background.default",
                                    borderRadius: 1,
                                    border: "1px solid",
                                    borderColor: "warning.main",
                                    mb: 3,
                                }}
                            >
                                <Typography variant="body1" color="warning.dark" sx={{ fontWeight: 500 }}>
                                    ⚠️ Please ensure you have verified the participant&apos;s identity before proceeding
                                </Typography>
                            </Box>
                        </Box>

                        {/* Action Buttons */}
                        <Box
                            sx={{
                                display: "flex",
                                gap: 2,
                                justifyContent: "center",
                            }}
                        >
                            <Button
                                variant="outlined"
                                onClick={handleManualModalClose}
                                sx={{
                                    minWidth: 120,
                                    height: 48,
                                    borderRadius: 2,
                                    textTransform: "none",
                                    fontWeight: 500,
                                }}
                                disabled={isAttendeeManuallyAuth}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                disabled={isAttendeeManuallyAuth}
                                onClick={() => handleButtonClick(activeUser)}
                                sx={{
                                    minWidth: 120,
                                    height: 48,
                                    borderRadius: 2,
                                    textTransform: "none",
                                    fontWeight: 600,
                                    bgcolor: "success.main",
                                    boxShadow: 3,
                                    "&:hover": {
                                        bgcolor: "success.dark",
                                        boxShadow: 4,
                                    },
                                    "&:disabled": {
                                        bgcolor: "success.light",
                                    },
                                }}
                            >
                                {isAttendeeManuallyAuth ? (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <CircularProgress size={20} color="inherit" />
                                        <span>Authenticating...</span>
                                    </Box>
                                ) : (
                                    <>
                                        <SiAuthelia size={18} style={{ marginRight: 8 }} />
                                        Authenticate
                                    </>
                                )}
                            </Button>
                        </Box>

                        {/* Loading Progress */}
                        {isAttendeeManuallyAuth && (
                            <Box sx={{ mt: 3 }}>
                                <LinearProgress
                                    sx={{
                                        width: "100%",
                                        height: 6,
                                        borderRadius: 3,
                                        backgroundColor: "success.light",
                                        "& .MuiLinearProgress-bar": {
                                            backgroundColor: "success.main",
                                            borderRadius: 3,
                                        },
                                    }}
                                />
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{
                                        display: "block",
                                        textAlign: "center",
                                        mt: 1,
                                        fontStyle: "italic",
                                    }}
                                >
                                    Processing authentication request...
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
