import {
    AutorenewOutlined,
    CalendarMonthOutlined,
    Close as CloseIcon,
    CloseOutlined,
    GroupOutlined,
    InfoOutlined,
} from "@mui/icons-material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import {
    Box,
    Button,
    Divider,
    Drawer,
    IconButton,
    LinearProgress,
    List,
    ListItem,
    ListItemText,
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
import AddAttendeeForm from "../../../components/AddAttendeeForm/AddAttendeeForm";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectProgramById,
    useGetProgramAttendeesQuery,
    useGetProgramsQuery,
    useManuallyAuthenticateAttendeeMutation,
} from "../../../lib/features/program/programSlice";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Event.module.scss";

export default function ProgramDetails() {
    const router = useRouter();
    const { isLoading, setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);
    const programId = router.query.program;
    const [mosip_secrets, setMosipSecrets] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [openManualModal, setOpenManualModal] = useState(false);
    const [activeUser, setActiveUser] = useState({});

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [openProgramDetail, setOpenProgramDetail] = useState(false);
    const [selectedRow, setSelectedRow] = useState();

    const { isLoading: isProgramLoading } = useGetProgramsQuery();
    const program = useSelector((state) => selectProgramById(state, programId));

    const {
        data: programAttendeesData,
        isError,
        error,
        isLoading: isProgramAttendeesDataLoading,
    } = useGetProgramAttendeesQuery({ id: programId });
    const programAttendees = programAttendeesData?.entities
        ? Object.values(programAttendeesData.entities)
        : [];

    const [
        manuallyAuthenticateAttendee,
        { isLoading: isAttendeeManuallyAuth },
    ] = useManuallyAuthenticateAttendeeMutation();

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
            const result = await manuallyAuthenticateAttendee({
                programId: programId,
                userId: user.id,
            }).unwrap();

            if (result.success) {
                NotificationManager.notify({
                    message: "Authentication successful!",
                    type: "success",
                });
            }
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error authenticating user!",
                type: "error",
            });
        }
    };

    const headCells = [
        {
            field: "name",
            headerName: "Name",
            width: 300,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "andrewID",
            headerName: "Andrew ID",
            width: 300,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "VID_end",
            headerName: "VID",
            width: 250,
            align: "center",
            headerAlign: "center",
            valueGetter: (params) => "********" + params.row.VID_end,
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
                        console.log("params", params);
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
                (program?.name?.length > 20
                    ? `${program?.name.slice(0, 30) + "..."}`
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
                <Tooltip title="View Program Details">
                    <Button
                        variant="outlined"
                        startIcon={<InfoOutlined />}
                        onClick={() => setOpenProgramDetail(true)}
                    >
                        View Details
                    </Button>
                </Tooltip>
                <ModalButton
                    text={"Add Attendee"}
                    startIcon={<IoMdAdd size={20} />}
                >
                    <AddAttendeeForm title={"Attendee"} programId={programId} />
                </ModalButton>
            </Box>

            {/* <pre>{JSON.stringify(activeUser, null, 4)}</pre> */}

            <EventDetailsModal
                eventDetails={program}
                attendees={programAttendees}
                openProgramDetail={openProgramDetail}
                setOpenProgramDetail={setOpenProgramDetail}
            />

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

            <Drawer
                open={isDrawerOpen}
                onClose={handleDrawerClose}
                anchor="right"
                variant="temporary"
            >
                {selectedRow && (
                    <Box sx={{ p: 3, width: 400 }}>
                        {/* Close Button and Header */}
                        <Box display="flex" alignItems="center" gap={2} mb={2}>
                            <IconButton onClick={handleDrawerClose}>
                                <CloseIcon />
                            </IconButton>
                            <Typography variant="h6">
                                Attendee Details
                            </Typography>
                        </Box>
                        <Divider />

                        {/* User Information Section */}
                        <Box my={2}>
                            <Typography variant="subtitle1">
                                User Information
                            </Typography>
                            <List>
                                <ListItem>
                                    <ListItemText
                                        primary="Full Name"
                                        secondary={selectedRow.name}
                                    />
                                </ListItem>
                                <ListItem>
                                    <ListItemText
                                        primary="Andrew ID"
                                        secondary={selectedRow.andrewID}
                                    />
                                </ListItem>
                                <ListItem>
                                    <ListItemText
                                        primary="VID"
                                        secondary={selectedRow.VID}
                                    />
                                </ListItem>
                            </List>
                        </Box>
                        <Divider />

                        {/* Event Information Section */}
                        <Box my={2}>
                            <Typography variant="subtitle1">
                                Program Information
                            </Typography>
                            <List>
                                <ListItem>
                                    <ListItemText
                                        primary="Program Name"
                                        secondary={program.name}
                                    />
                                </ListItem>
                                <ListItem>
                                    <ListItemText
                                        primary="Description"
                                        secondary={program.description}
                                    />
                                </ListItem>
                                <ListItem>
                                    <ListItemText
                                        primary="Start Date"
                                        secondary={new Date(
                                            program.startDate
                                        ).toDateString()}
                                    />
                                </ListItem>
                                <ListItem>
                                    <ListItemText
                                        primary="End Date"
                                        secondary={new Date(
                                            program.endDate
                                        ).toDateString()}
                                    />
                                </ListItem>
                                <ListItem>
                                    <ListItemText
                                        primary="Status"
                                        secondary={program.status}
                                    />
                                </ListItem>
                            </List>
                        </Box>
                        <Divider />

                        {/* Subsidy Information Section */}
                        <Box my={2}>
                            <Typography variant="subtitle1">
                                Subsidy Information
                            </Typography>
                            {selectedRow.subsidies?.map((subsidy) => (
                                <Box
                                    key={subsidy._id}
                                    sx={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 1,
                                        border: "1px solid #ddd",
                                        borderRadius: 2,
                                        p: 2,
                                        mb: 2,
                                    }}
                                >
                                    <Typography variant="subtitle2">
                                        Item: {subsidy.item.name}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        sx={{ color: "text.secondary" }}
                                    >
                                        Code: {subsidy.item.code}
                                    </Typography>
                                    <Box
                                        display="flex"
                                        alignItems="center"
                                        gap={1}
                                    >
                                        <Typography variant="body2">
                                            Percentage:
                                        </Typography>
                                        <input
                                            type="number"
                                            defaultValue={subsidy.percentage}
                                            onChange={(e) =>
                                                handleEditSubsidy(
                                                    subsidy._id,
                                                    "percentage",
                                                    e.target.value
                                                )
                                            }
                                            style={{
                                                width: "60px",
                                                padding: "4px",
                                                border: "1px solid #ccc",
                                                borderRadius: "4px",
                                            }}
                                        />
                                        %
                                    </Box>
                                    <Box
                                        display="flex"
                                        alignItems="center"
                                        gap={1}
                                    >
                                        <Typography variant="body2">
                                            Name:
                                        </Typography>
                                        <input
                                            type="text"
                                            defaultValue={subsidy.item.name}
                                            onChange={(e) =>
                                                handleEditSubsidy(
                                                    subsidy._id,
                                                    "itemName",
                                                    e.target.value
                                                )
                                            }
                                            style={{
                                                flex: 1,
                                                padding: "4px",
                                                border: "1px solid #ccc",
                                                borderRadius: "4px",
                                            }}
                                        />
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                        <Divider />

                        {/* Save Button */}
                        <Box display="flex" justifyContent="flex-end" mt={2}>
                            <Button
                                variant="contained"
                                color="primary"
                                // onClick={saveSubsidyChanges}
                                disabled={isLoading}
                            >
                                Save Changes
                            </Button>
                        </Box>
                    </Box>
                )}
            </Drawer>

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

            <Modal
                open={openManualModal}
                onClose={handleManualModalClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <Box className={styles.Modal}>
                    <Box className={styles.CloseButton}>
                        <IconButton onClick={handleManualModalClose}>
                            <CloseIcon sx={{ color: "#fff" }} />
                        </IconButton>
                    </Box>
                    <Box
                        className={styles.ContentWrapper}
                        sx={{
                            margin: "10px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "column",
                        }}
                    >
                        <Typography variant="h6" gutterBottom>
                            <p>
                                Would you like to authenticate{" "}
                                {activeUser.user?.name} manually?
                            </p>
                            <Divider style={{ margin: "16px 0" }} />
                        </Typography>

                        <Button
                            variant="contained"
                            disabled={isLoading}
                            onClick={() => handleButtonClick(activeUser)}
                            sx={{
                                backgroundColor: "primary.main",
                                "&:hover": {
                                    backgroundColor: "primary.main",
                                    boxShadow: "none",
                                },
                            }}
                        >
                            AUTHENTICATE
                        </Button>
                        {isLoading && (
                            <LinearProgress
                                sx={{ width: "178px", height: "5px" }}
                            />
                        )}
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}

const EventDetailsModal = ({
    eventDetails,
    attendees,
    setOpenProgramDetail,
    openProgramDetail,
}) => {
    return (
        <div>
            <Modal
                open={openProgramDetail}
                onClose={() => setOpenProgramDetail(false)}
            >
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: { xs: "90%", sm: 500, md: 700 },
                        bgcolor: "background.paper",
                        boxShadow: 24,
                        p: 4,
                        borderRadius: 2,
                    }}
                >
                    <Box
                        display={"flex"}
                        justifyContent={"space-between"}
                        alignItems={"center"}
                        mb={1}
                    >
                        <Typography variant="h6">
                            {eventDetails?.name}
                        </Typography>
                        <IconButton onClick={() => setOpenProgramDetail(false)}>
                            <CloseOutlined
                                color="primary"
                                sx={{ fontWeight: 600 }}
                            />
                        </IconButton>
                    </Box>
                    {/* <pre>{JSON.stringify(eventDetails, null, 4)}</pre> */}
                    <Divider />
                    <Box my={2}>
                        {[
                            {
                                icon: <CalendarMonthOutlined />,
                                label: "Start Date",
                                value:
                                    eventDetails?.startDate &&
                                    new Date(
                                        eventDetails?.startDate
                                    ).toDateString(),
                            },
                            {
                                icon: <CalendarMonthOutlined />,
                                label: "End Date",
                                value:
                                    eventDetails?.endDate &&
                                    new Date(
                                        eventDetails?.endDate
                                    ).toDateString(),
                            },

                            {
                                icon: <CalendarMonthOutlined />,
                                label: "Date Created",
                                value:
                                    eventDetails?.createdAt &&
                                    new Date(
                                        eventDetails?.createdAt
                                    ).toDateString(),
                            },
                            {
                                icon: <AutorenewOutlined />,
                                label: "Status",
                                value: eventDetails?.status,
                            },
                            {
                                icon: <GroupOutlined />,
                                label: "No. of Attendees",
                                value: attendees?.length || 0,
                            },

                            {
                                icon: <DescriptionOutlinedIcon />,
                                label: "Description",
                                value: eventDetails?.description,
                            },
                        ].map((info, index) => (
                            <Box
                                key={info.label + index + "status"}
                                display={"flex"}
                                gap={1}
                                mt={1}
                                py={1}
                                px={2}
                                border={"1px solid #eee"}
                                borderRadius={1}
                                backgroundColor={"grey.100"}
                            >
                                <Typography mt={0.5}> {info.icon}</Typography>
                                <Box>
                                    <Typography fontSize={"1rem"} variant="h6">
                                        {info.label}
                                    </Typography>
                                    <Typography variant="caption">
                                        {info.value}
                                    </Typography>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                    {/* <Divider />
                    <Box mt={3} textAlign="right">
                        <Button
                            variant="contained"
                            onClick={() => setOpenProgramDetail(false)}
                        >
                            Close
                        </Button>
                    </Box> */}
                </Box>
            </Modal>
        </div>
    );
};
