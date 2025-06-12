import {
    AutorenewOutlined,
    CalendarMonthOutlined,
    DescriptionOutlined,
    GroupOutlined,
    Groups,
    Inventory,
    ListAltOutlined,
    PersonOutline,
    DeleteOutline,
} from "@mui/icons-material";
import { Avatar, Box, Divider, Paper, Tab, Tabs, Typography, IconButton, Tooltip } from "@mui/material";
import React, { useState } from "react";
import {
    useUpdateProgramCoordinatorsMutation,
    useUpdateProgramIntegratorsMutation,
} from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";
import AddCoordinator from "./AddCoordinator";
import AddIntegrator from "./AddIntegrators";
import AddProduct from "./AddProducts";

const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index} style={{ paddingTop: "16px" }}>
        {value === index && children}
    </div>
);

const PersonCard = ({ person, type = "coordinator", onRemove, isRemoving }) => {
    // Handle different data structures for coordinators vs integrators
    const displayName = type === "integrator" ? person?.name : person?.name || person?.full_name;
    const displayEmail = type === "integrator" ? person?.code : person?.email;
    const avatarLetter = displayName?.[0] || displayEmail?.[0] || "?";

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                p: 1.5,
                backgroundColor: "grey.50",
                borderRadius: 1,
                mb: 1,
                opacity: isRemoving ? 0.5 : 1,
            }}
        >
            <Avatar>{avatarLetter}</Avatar>
            <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2">{displayName}</Typography>
                <Typography variant="caption" color="text.secondary">
                    {displayEmail}
                </Typography>
            </Box>
            <Tooltip title={`Remove ${type}`}>
                <IconButton
                    size="small"
                    color="error"
                    onClick={() => onRemove(person)}
                    disabled={isRemoving}
                    sx={{
                        "&:hover": {
                            backgroundColor: "error.light",
                            color: "white",
                        },
                    }}
                >
                    <DeleteOutline fontSize="small" />
                </IconButton>
            </Tooltip>
        </Box>
    );
};

const ProductCard = ({ product }) => (
    <Paper
        elevation={0}
        sx={{
            p: 2,
            mb: 1.5,
            backgroundColor: "grey.50",
        }}
    >
        <Box sx={{ display: "flex", gap: 1 }}>
            <ListAltOutlined color="primary" />
            <Box>
                <Typography variant="subtitle2">{product?.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                    {`Product code: ${product?.code}`}
                </Typography>
            </Box>
        </Box>
    </Paper>
);

const ProgramDetailsModal = ({ eventDetails, attendees }) => {
    const [tabValue, setTabValue] = useState(0);
    const [removingCoordinator, setRemovingCoordinator] = useState(null);
    const [removingIntegrator, setRemovingIntegrator] = useState(null);

    // RTK Query mutations
    const [updateProgramCoordinators] = useUpdateProgramCoordinatorsMutation();
    const [updateProgramIntegrators] = useUpdateProgramIntegratorsMutation();

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleRemoveCoordinator = async (coordinatorToRemove) => {
        setRemovingCoordinator(coordinatorToRemove._id);

        try {
            // Get current coordinator IDs and filter out the one to remove
            const currentCoordinatorIds = eventDetails?.coordinators?.map((c) => c._id) || [];
            const updatedCoordinatorIds = currentCoordinatorIds.filter((id) => id !== coordinatorToRemove._id);

            await updateProgramCoordinators({
                id: eventDetails._id,
                coordinators: updatedCoordinatorIds,
            }).unwrap();

            NotificationManager.notify({
                message: `${coordinatorToRemove.full_name || coordinatorToRemove.name} removed successfully`,
                type: "success",
            });
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error removing coordinator",
                type: "error",
            });
        } finally {
            setRemovingCoordinator(null);
        }
    };

    const handleRemoveIntegrator = async (integratorToRemove) => {
        setRemovingIntegrator(integratorToRemove._id);

        try {
            // Get current integrator IDs and filter out the one to remove
            const currentIntegratorIds = eventDetails?.integrators?.map((i) => i._id) || [];
            const updatedIntegratorIds = currentIntegratorIds.filter((id) => id !== integratorToRemove._id);

            await updateProgramIntegrators({
                id: eventDetails._id,
                integrators: updatedIntegratorIds,
            }).unwrap();

            NotificationManager.notify({
                message: `${integratorToRemove.name} removed successfully`,
                type: "success",
            });
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error removing integrator",
                type: "error",
            });
        } finally {
            setRemovingIntegrator(null);
        }
    };

    const basicInfo = [
        {
            icon: <CalendarMonthOutlined color="primary" />,
            label: "Start Date",
            value: eventDetails?.startDate && new Date(eventDetails?.startDate).toDateString(),
        },
        {
            icon: <CalendarMonthOutlined color="primary" />,
            label: "End Date",
            value: eventDetails?.endDate && new Date(eventDetails?.endDate).toDateString(),
        },
        {
            icon: <CalendarMonthOutlined color="primary" />,
            label: "Date Created",
            value: eventDetails?.createdAt && new Date(eventDetails?.createdAt).toDateString(),
        },
        {
            icon: <AutorenewOutlined color="primary" />,
            label: "Status",
            value: eventDetails?.status.charAt(0) + eventDetails?.status.toLowerCase().slice(1),
        },
        {
            icon: <GroupOutlined color="primary" />,
            label: "No. of Attendees",
            value: attendees?.length || 0,
        },
        {
            icon: <DescriptionOutlined color="primary" />,
            label: "Description",
            value: eventDetails?.description,
        },
    ];

    return (
        <Box sx={{ height: "65vh", overflowY: "auto" }}>
            <Typography variant="h6">{eventDetails?.name}</Typography>
            <Divider sx={{ py: 1 }} />

            <Box sx={{ minHeight: "55vh", overflowY: "auto", pr: 3, pb: 3 }}>
                <Tabs value={tabValue} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
                    <Tab icon={<DescriptionOutlined />} label="Basic Info" iconPosition="start" />
                    <Tab icon={<PersonOutline />} label="Coordinators" iconPosition="start" />
                    <Tab icon={<Groups />} label="Integrators" iconPosition="start" />
                    <Tab icon={<Inventory />} label="Products" iconPosition="start" />
                </Tabs>

                <TabPanel value={tabValue} index={0}>
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 1,
                        }}
                    >
                        {basicInfo.map((info, index) => (
                            <Box
                                key={info.label + index}
                                sx={{
                                    display: "flex",
                                    gap: 1,
                                    p: 2,
                                    backgroundColor: "grey.50",
                                    borderRadius: 1,
                                }}
                            >
                                {info.icon}
                                <Box sx={{ display: "flex", gap: 1 }}>
                                    <Typography variant="subtitle1" sx={{ mt: -0.5 }} color="text.secondary">
                                        {info.label}:
                                    </Typography>
                                    <Typography variant="body2">{info.value}</Typography>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                    {eventDetails?.coordinators?.length > 0 ? (
                        <>
                            {eventDetails?.coordinators?.map((coordinator, index) => (
                                <PersonCard
                                    key={coordinator._id || coordinator.id || index}
                                    person={coordinator}
                                    type="coordinator"
                                    onRemove={handleRemoveCoordinator}
                                    isRemoving={removingCoordinator === coordinator._id}
                                />
                            ))}
                        </>
                    ) : (
                        <Typography align="center" sx={{ mt: 2 }} variant="body2" color="text.secondary">
                            No coordinators found
                        </Typography>
                    )}
                    <Box sx={{ mt: 5 }}>
                        <AddCoordinator programId={eventDetails?._id} eventDetails={eventDetails} />
                    </Box>
                </TabPanel>

                <TabPanel value={tabValue} index={2}>
                    {eventDetails?.integrators?.length > 0 ? (
                        <>
                            {eventDetails?.integrators?.map((integrator, index) => (
                                <PersonCard
                                    key={integrator._id || integrator.id || index}
                                    person={integrator}
                                    type="integrator"
                                    onRemove={handleRemoveIntegrator}
                                    isRemoving={removingIntegrator === integrator._id}
                                />
                            ))}
                        </>
                    ) : (
                        <Typography align="center" sx={{ mt: 2 }} variant="body2" color="text.secondary">
                            No integrators found
                        </Typography>
                    )}
                    <Box sx={{ mt: 5 }}>
                        <AddIntegrator programId={eventDetails?._id} eventDetails={eventDetails} />
                    </Box>
                </TabPanel>

                <TabPanel value={tabValue} index={3}>
                    {eventDetails?.products?.length > 0 ? (
                        <>
                            {eventDetails?.products?.map((product, index) => (
                                <ProductCard key={product._id || product.id || index} product={product} />
                            ))}
                        </>
                    ) : (
                        <Typography align="center" sx={{ mt: 2 }} variant="body2" color="text.secondary">
                            No products found
                        </Typography>
                    )}
                    <Box sx={{ mt: 5 }}>
                        <AddProduct programId={eventDetails?._id} eventDetails={eventDetails} />
                    </Box>
                </TabPanel>
            </Box>
        </Box>
    );
};

export default ProgramDetailsModal;
