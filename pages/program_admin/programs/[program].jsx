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
import {
    selectCurrentAccessToken,
    selectCurrentRole,
} from "../../../lib/features/auth/authSlice";
import { useGetMosipSecretsQuery } from "../../../lib/features/mosip/mosipSlice";
import {
    selectProgramById,
    useGetProgramBeneficiariesQuery,
    useGetProgramsQuery,
    useManuallyAuthenticateBeneficiaryMutation,
    useUpdateBeneficiarySubsidyMutation,
} from "../../../lib/features/program/programSlice";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Event.module.scss";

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
    const [updateBeneficiarySubsidy, { isLoading: isBeneficiaryUpdating }] =
        useUpdateBeneficiarySubsidyMutation();

    const skipCondition = !programId || !accessToken;

    const {
        data: beneficiariesData,
        isError,
        error,
    } = useGetProgramBeneficiariesQuery(
        { id: programId },
        { skip: skipCondition }
    );
    const beneficiaries = beneficiariesData?.entities
        ? Object.values(beneficiariesData.entities)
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
            beneficiaries.length === 0);

    useEffect(() => {
        setOpenModal(false);
        setOpenManualModal(false);

        if (programId && !program?.length) {
            setLoading(isProgramLoading);
        }
        if (isError) {
            NotificationManager.notify({
                message:
                    error?.data?.message || "Failed to fetch Beneficiaries!",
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
                message:
                    result.message ||
                    "Beneficiary subsidies updated successfully!",
                type: "success",
            });
        } catch (error) {
            // Show error notification
            NotificationManager.notify({
                message:
                    error?.data?.message ||
                    "Error updating beneficiary subsidies!",
                type: "error",
            });
        }
    };

    const handleAddSubsidy = (newProduct) => {
        // Find the product details from program.products
        const productDetails = program.products.find(
            (product) => product.code === newProduct.productCode
        );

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
            const updatedSubsidies = selectedRow.subsidies.filter(
                (subsidy) => subsidy._id !== subsidyId
            );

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
                message:
                    result.message ||
                    "Beneficiary subsidy removed successfully!",
                type: "success",
            });
        } catch (error) {
            // Show error notification
            NotificationManager.notify({
                message:
                    error?.data?.message ||
                    "Error removing beneficiary subsidy!",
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
                message:
                    result.message ||
                    "Beneficiary subsidies updated successfully!",
                type: "success",
            });

            handleDrawerClose();
        } catch (error) {
            NotificationManager.notify({
                message:
                    error?.data?.message ||
                    "Error updating beneficiary subsidies!",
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
            // width: 200,
            flex: 1,
            headerAlign: "left",
            align: "left",
            renderCell: (params) => (params.row.vid ? params.row.vid : "-"),
        },
        {
            field: "uin",
            headerName: "UIN",
            // width: 250,
            flex: 1,
            align: "center",
            headerAlign: "center",
        },
        {
            field: "biometric_auth",
            // width: 250,
            flex: 1,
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
            // width: 250,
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
            // width: 100,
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

    console.log("ROLE", currentRole);

    return (
        <Layout
            user_role={currentRole}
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
                        attendees={beneficiaries}
                    />
                </ModalButton>
                <Box display="flex" gap={2}>
                    {hasMissingFiles && (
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
                    )}
                    <ModalButton
                        text="Add Beneficiary"
                        startIcon={<IoMdAdd size={20} />}
                    >
                        <AddBeneficiaryForm
                            title="Beneficiary"
                            programId={programId}
                            program={program}
                        />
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
                            }/${mosipSecret}?callback=${encodeURIComponent(
                                defaultConfig.mosipCallbackUrl
                            )}&userId=${activeUser?._id}&eventId=${programId}`}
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
