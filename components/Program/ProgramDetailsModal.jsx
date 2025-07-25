import {
    AutorenewOutlined,
    CalendarMonthOutlined,
    DeleteOutline,
    DescriptionOutlined,
    GroupOutlined,
    Groups,
    Inventory,
    ListAltOutlined,
    PersonOutline,
    Warning,
} from "@mui/icons-material";
import {
    Avatar,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Divider,
    IconButton,
    Paper,
    Tab,
    Tabs,
    Tooltip,
    Typography,
} from "@mui/material";
import { useState } from "react";
import { useSelector } from "react-redux";
import { selectCurrentRole } from "../../lib/features/auth/authSlice";
import {
    useUpdateProgramCoordinatorsMutation,
    useUpdateProgramProductsMutation,
    useUpdateProgramIntegratorsMutation,
} from "../../lib/features/program/programApi";
import NotificationManager from "../../lib/NotificationManager";
import AddCoordinator from "./AddCoordinator";
import AddIntegrator from "./AddIntegrators";
import AddProduct from "./AddProducts";

const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index} style={{ paddingTop: "16px" }}>
        {value === index && children}
    </div>
);

const PersonCard = ({ person, type = "coordinator", onRemove, isRemoving, role }) => {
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
            {role !== "viewer" && role !== "coordinator" && (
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
            )}
        </Box>
    );
};

const ProductCard = ({ product, onRemove, isRemoving, role }) => (
    <Paper
        elevation={0}
        sx={{
            p: 2,
            mb: 1.5,
            backgroundColor: "grey.50",
            opacity: isRemoving ? 0.5 : 1,
        }}
    >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <ListAltOutlined color="primary" />
            <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2">{product?.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                    {`Product code: ${product?.code}`}
                </Typography>
            </Box>
            {role !== "viewer" && role !== "coordinator" && (
                <Tooltip title="Remove product">
                    <IconButton
                        size="small"
                        color="error"
                        onClick={() => onRemove(product)}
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
            )}
        </Box>
    </Paper>
);

// Confirmation Dialog Component
const DeleteConfirmationDialog = ({ open, onClose, onConfirm, person, type, isLoading }) => {
    const getDisplayName = () => {
        if (type === "integrator") return person?.name;
        if (type === "product") return person?.name;
        return person?.name || person?.full_name;
    };

    const getItemType = () => {
        return type === "product" ? "product" : type;
    };

    const displayName = getDisplayName();

    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby="delete-confirmation-title"
            aria-describedby="delete-confirmation-description"
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle
                id="delete-confirmation-title"
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    color: "error.main",
                }}
            >
                <Warning color="error" />
                Confirm Removal
            </DialogTitle>
            <DialogContent>
                <DialogContentText id="delete-confirmation-description">
                    Are you sure you want to remove <strong>{displayName}</strong> as a {getItemType()} from this
                    program?
                </DialogContentText>
                <DialogContentText sx={{ mt: 1, fontSize: "0.875rem", color: "text.secondary" }}>
                    This action cannot be undone.
                    {type === "product"
                        ? " The product will no longer be associated with this program."
                        : ` The ${getItemType()} will lose access to this program.`}
                </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ p: 2, gap: 1 }}>
                <Button onClick={onClose} variant="outlined" disabled={isLoading}>
                    Cancel
                </Button>
                <Button
                    onClick={onConfirm}
                    variant="contained"
                    color="error"
                    disabled={isLoading}
                    sx={{ minWidth: 100 }}
                >
                    {isLoading ? "Removing..." : "Remove"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

const ProgramDetailsModal = ({ eventDetails, attendees }) => {
    const [tabValue, setTabValue] = useState(0);
    const [removingCoordinator, setRemovingCoordinator] = useState(null);
    const [removingIntegrator, setRemovingIntegrator] = useState(null);
    const [removingProduct, setRemovingProduct] = useState(null);
    const role = useSelector(selectCurrentRole);

    // Confirmation dialog states
    const [confirmationDialog, setConfirmationDialog] = useState({
        open: false,
        person: null,
        type: null,
    });

    // RTK Query mutations
    const [updateProgramCoordinators] = useUpdateProgramCoordinatorsMutation();
    const [updateProgramIntegrators] = useUpdateProgramIntegratorsMutation();
    const [updateProgramProducts] = useUpdateProgramProductsMutation();

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    // Show confirmation dialog
    const showConfirmationDialog = (item, type) => {
        setConfirmationDialog({
            open: true,
            person: item,
            type,
        });
    };

    // Close confirmation dialog
    const closeConfirmationDialog = () => {
        setConfirmationDialog({
            open: false,
            person: null,
            type: null,
        });
    };

    // Handle confirmed removal
    const handleConfirmedRemoval = async () => {
        const { person, type } = confirmationDialog;

        if (type === "coordinator") {
            await executeRemoveCoordinator(person);
        } else if (type === "integrator") {
            await executeRemoveIntegrator(person);
        } else if (type === "product") {
            await executeRemoveProduct(person);
        }

        closeConfirmationDialog();
    };

    // Execute coordinator removal
    const executeRemoveCoordinator = async (coordinatorToRemove) => {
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

    // Execute integrator removal
    const executeRemoveIntegrator = async (integratorToRemove) => {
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

    const executeRemoveProduct = async (productToRemove) => {
        // Use code instead of _id since products don't have _id
        setRemovingProduct(productToRemove.code);

        try {
            const currentProducts = eventDetails?.products || [];

            // Filter out the product to remove by comparing codes
            const updatedProducts = currentProducts.filter((product) => product.code !== productToRemove.code);

            const updatedProductsForAPI = updatedProducts.map((product) => ({
                code: product.code,
                name: product.name,
            }));

            await updateProgramProducts({
                id: eventDetails._id,
                items: updatedProductsForAPI,
            }).unwrap();

            NotificationManager.notify({
                message: `${productToRemove.name} removed successfully`,
                type: "success",
            });
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error removing product",
                type: "error",
            });
        } finally {
            setRemovingProduct(null);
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

    const isLoading = removingCoordinator || removingIntegrator || removingProduct;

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
                                    role={role}
                                    key={coordinator._id || coordinator.id || index}
                                    person={coordinator}
                                    type="coordinator"
                                    onRemove={(person) => showConfirmationDialog(person, "coordinator")}
                                    isRemoving={removingCoordinator === coordinator._id}
                                />
                            ))}
                        </>
                    ) : (
                        <Typography align="center" sx={{ mt: 2 }} variant="body2" color="text.secondary">
                            No coordinators found
                        </Typography>
                    )}
                    {role !== "viewer" && role !== "coordinator" && (
                        <Box sx={{ mt: 5 }}>
                            <AddCoordinator programId={eventDetails?._id} eventDetails={eventDetails} />
                        </Box>
                    )}
                </TabPanel>

                <TabPanel value={tabValue} index={2}>
                    {eventDetails?.integrators?.length > 0 ? (
                        <>
                            {eventDetails?.integrators?.map((integrator, index) => (
                                <PersonCard
                                    role={role}
                                    key={integrator._id || integrator.id || index}
                                    person={integrator}
                                    type="integrator"
                                    onRemove={(person) => showConfirmationDialog(person, "integrator")}
                                    isRemoving={removingIntegrator === integrator._id}
                                />
                            ))}
                        </>
                    ) : (
                        <Typography align="center" sx={{ mt: 2 }} variant="body2" color="text.secondary">
                            No integrators found
                        </Typography>
                    )}
                    {role !== "viewer" && role !== "coordinator" && (
                        <Box sx={{ mt: 5 }}>
                            <AddIntegrator programId={eventDetails?._id} eventDetails={eventDetails} />
                        </Box>
                    )}
                </TabPanel>

                <TabPanel value={tabValue} index={3}>
                    {eventDetails?.products?.length > 0 ? (
                        <>
                            {eventDetails?.products?.map((product, index) => (
                                <ProductCard
                                    key={product.code || index}
                                    product={product}
                                    role={role}
                                    onRemove={(product) => showConfirmationDialog(product, "product")}
                                    isRemoving={removingProduct === product.code}
                                />
                            ))}
                        </>
                    ) : (
                        <Typography align="center" sx={{ mt: 2 }} variant="body2" color="text.secondary">
                            No products found
                        </Typography>
                    )}
                    {role !== "viewer" && role !== "coordinator" && (
                        <Box sx={{ mt: 5 }}>
                            <AddProduct programId={eventDetails?._id} eventDetails={eventDetails} />
                        </Box>
                    )}
                </TabPanel>
            </Box>

            {/* Confirmation Dialog */}
            <DeleteConfirmationDialog
                open={confirmationDialog.open}
                onClose={closeConfirmationDialog}
                onConfirm={handleConfirmedRemoval}
                person={confirmationDialog.person}
                type={confirmationDialog.type}
                isLoading={isLoading}
            />
        </Box>
    );
};

export default ProgramDetailsModal;
