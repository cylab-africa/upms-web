import {
    AutorenewOutlined,
    CalendarMonthOutlined,
    CancelOutlined,
    DeleteOutline,
    DescriptionOutlined,
    EditOutlined,
    GroupOutlined,
    Groups,
    Inventory,
    Inventory2,
    ListAltOutlined,
    PersonOutline,
    SaveOutlined,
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
    InputAdornment,
    Paper,
    Tab,
    Tabs,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectCurrentRole } from "../../lib/features/auth/authSlice";
import {
    useUpdateProgramCoordinatorsMutation,
    useUpdateProgramIntegratorsMutation,
    useUpdateProgramProductsMutation,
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

const ProductCard = ({ product, onRemove, onEdit, isRemoving, isEditing, role }) => {
    // Handle both old and new product formats
    const productName = product?.item?.name || product?.name;
    const productCode = product?.item?.code || product?.code;
    const productPercentage = product?.percentage;

    const [editData, setEditData] = useState({
        name: productName || "",
        code: productCode || "",
        percentage: productPercentage || 0,
    });

    const [errors, setErrors] = useState({});

    // Update editData when product changes
    useEffect(() => {
        setEditData({
            name: productName || "",
            code: productCode || "",
            percentage: productPercentage || 0,
        });
    }, [productName, productCode, productPercentage]);

    const handleEditChange = (field, value) => {
        setEditData((prev) => ({
            ...prev,
            [field]: value,
        }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors((prev) => ({
                ...prev,
                [field]: null,
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!editData.name.trim()) {
            newErrors.name = "Product name is required";
        }

        if (!editData.code.trim()) {
            newErrors.code = "Product code is required";
        }

        if (editData.percentage < 0 || editData.percentage > 100) {
            newErrors.percentage = "Percentage must be between 0-100";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSaveEdit = () => {
        if (validateForm()) {
            onEdit(product, editData);
        }
    };

    const handleCancelEdit = () => {
        // Reset to original values
        setEditData({
            name: productName || "",
            code: productCode || "",
            percentage: productPercentage || 0,
        });
        setErrors({});
        onEdit(product, null, true); // Cancel edit
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter" && e.ctrlKey) {
            handleSaveEdit();
        } else if (e.key === "Escape") {
            handleCancelEdit();
        }
    };

    return (
        <Paper
            elevation={0}
            sx={{
                p: 2,
                mb: 1.5,
                backgroundColor: "grey.50",
                opacity: isRemoving ? 0.5 : 1,
                border: 1,
                borderColor: "grey.300",
                borderRadius: 2,
            }}
        >
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <ListAltOutlined color="primary" sx={{ mt: 0.5 }} />
                <Box sx={{ flex: 1 }}>
                    {isEditing ? (
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
                            <TextField
                                size="small"
                                label="Product Name"
                                value={editData.name}
                                onChange={(e) => handleEditChange("name", e.target.value)}
                                onKeyDown={handleKeyPress}
                                error={!!errors.name}
                                helperText={errors.name}
                                required
                                autoFocus
                                fullWidth
                            />

                            <TextField
                                size="small"
                                label="Product Code"
                                value={editData.code}
                                onChange={(e) => handleEditChange("code", e.target.value.toUpperCase())}
                                onKeyDown={handleKeyPress}
                                error={!!errors.code}
                                helperText={errors.code}
                                required
                                fullWidth
                            />

                            <TextField
                                size="small"
                                label="Discount"
                                type="number"
                                value={editData.percentage}
                                onChange={(e) => handleEditChange("percentage", Number(e.target.value))}
                                onKeyDown={handleKeyPress}
                                error={!!errors.percentage}
                                helperText={errors.percentage}
                                required
                                fullWidth
                                InputProps={{
                                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
                                    inputProps: {
                                        min: 0,
                                        max: 100,
                                        step: 1,
                                    },
                                }}
                            />

                            {/* Action Buttons */}
                            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", mt: 1 }}>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    onClick={handleCancelEdit}
                                    disabled={isRemoving}
                                    startIcon={<CancelOutlined />}
                                    sx={{
                                        color: "text.secondary",
                                        borderColor: "grey.400",
                                        "&:hover": {
                                            borderColor: "grey.600",
                                            backgroundColor: "grey.50",
                                        },
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="contained"
                                    size="small"
                                    onClick={handleSaveEdit}
                                    disabled={isRemoving}
                                    startIcon={<SaveOutlined />}
                                    sx={{
                                        backgroundColor: "primary.main",
                                        "&:hover": {
                                            backgroundColor: "primary.dark",
                                        },
                                    }}
                                >
                                    Save Changes
                                </Button>
                            </Box>
                        </Box>
                    ) : (
                        <Box>
                            <Typography variant="subtitle2">{productName || "Unknown Product"}</Typography>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: "text.secondary",
                                        fontSize: "0.75rem",
                                        fontWeight: 500,
                                    }}
                                >
                                    Code:
                                </Typography>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: "text.primary",
                                        fontSize: "0.75rem",
                                        fontWeight: 600,
                                        px: 0.75,
                                        py: 0.25,
                                        borderRadius: 0.5,
                                        backgroundColor: "grey.100",
                                    }}
                                >
                                    {productCode || "N/A"}
                                </Typography>
                                <Box sx={{ width: "1px", height: 12, backgroundColor: "grey.500" }} />
                                {productPercentage !== undefined && (
                                    <>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: "text.secondary",
                                                    fontSize: "0.75rem",
                                                    fontWeight: 500,
                                                }}
                                            >
                                                Discount:
                                            </Typography>
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: "success.dark",
                                                    fontSize: "0.75rem",
                                                    fontWeight: 600,
                                                    px: 0.75,
                                                    py: 0.25,
                                                    borderRadius: 0.5,
                                                    backgroundColor: "success.100",
                                                }}
                                            >
                                                {productPercentage}%
                                            </Typography>
                                        </Box>
                                    </>
                                )}
                            </Box>
                        </Box>
                    )}
                </Box>

                {role !== "viewer" && role !== "coordinator" && !isEditing && (
                    <Box sx={{ display: "flex", gap: 1 }}>
                        <Tooltip title="Edit product">
                            <IconButton
                                size="small"
                                color="primary"
                                onClick={() => onEdit(product)}
                                disabled={isRemoving}
                                sx={{
                                    "&:hover": {
                                        backgroundColor: "primary.light",
                                        color: "white",
                                    },
                                }}
                            >
                                <EditOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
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
                    </Box>
                )}
            </Box>
        </Paper>
    );
};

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
    const [editingProduct, setEditingProduct] = useState(null);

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
        // Use code for identification since that's the unique identifier
        const productIdentifier = productToRemove.item?.code || productToRemove.code;
        setRemovingProduct(productIdentifier);

        try {
            const currentProducts = eventDetails?.products || [];

            // Filter out the product to remove by comparing codes
            const updatedProducts = currentProducts.filter((product) => {
                // Handle both new format (product.item.code) and old format (product.code)
                const currentProductCode = product.item?.code || product.code;
                const removeProductCode = productToRemove.item?.code || productToRemove.code;

                return currentProductCode !== removeProductCode;
            });

            // Ensure all remaining products are in the correct format for the API
            const formattedProducts = updatedProducts.map((product) => {
                // If product is already in new format
                if (product.item && product.percentage !== undefined) {
                    return {
                        item: {
                            code: product.item.code,
                            name: product.item.name,
                        },
                        percentage: product.percentage,
                    };
                }
                // If product is in old format, convert it
                return {
                    item: {
                        code: product.code,
                        name: product.name,
                    },
                    percentage: product.percentage || 0,
                };
            });

            // Call the RTK mutation with the correct parameter name
            await updateProgramProducts({
                id: eventDetails._id,
                products: formattedProducts, // Changed from 'items' to 'products'
            }).unwrap();

            const productName = productToRemove.item?.name || productToRemove.name;
            NotificationManager.notify({
                message: `${productName} removed successfully`,
                type: "success",
            });
        } catch (error) {
            console.error("Remove product error:", error);
            NotificationManager.notify({
                message: error?.data?.message || "Error removing product",
                type: "error",
            });
        } finally {
            setRemovingProduct(null);
        }
    };

    const handleEditProduct = async (productToEdit, editData = null, isCancel = false) => {
        // If canceling edit
        if (isCancel) {
            setEditingProduct(null);
            return;
        }

        // If starting edit mode
        if (!editData) {
            setEditingProduct(productToEdit);
            return;
        }

        // If saving edit
        try {
            const currentProducts = eventDetails?.products || [];
            console.log("Current products before edit:", currentProducts);
            console.log("Product to edit:", productToEdit);
            console.log("Edit data:", editData);

            // Find and update the specific product
            const updatedProducts = currentProducts.map((product) => {
                const currentProductCode = product.item?.code || product.code;
                const editProductCode = productToEdit.item?.code || productToEdit.code;

                if (currentProductCode === editProductCode) {
                    // Update this product with new data
                    return {
                        item: {
                            code: editData.code,
                            name: editData.name,
                        },
                        percentage: editData.percentage,
                    };
                }

                // Keep other products unchanged but ensure proper format
                return {
                    item: {
                        code: product.item?.code || product.code,
                        name: product.item?.name || product.name,
                    },
                    percentage: product.percentage || 0,
                };
            });

            console.log("Updated products after edit:", updatedProducts);

            // Call the RTK mutation
            await updateProgramProducts({
                id: eventDetails._id,
                products: updatedProducts,
            }).unwrap();

            NotificationManager.notify({
                message: `${editData.name} updated successfully`,
                type: "success",
            });

            // Exit edit mode
            setEditingProduct(null);
        } catch (error) {
            console.error("Edit product error:", error);
            NotificationManager.notify({
                message: error?.data?.message || "Error updating product",
                type: "error",
            });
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
        {
            icon: <Inventory2 color="primary" />,
            label: "Program Level",
            value: eventDetails?.subsidyType,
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
                        {basicInfo?.map((info, index) => (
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
                            {eventDetails?.products?.map((product, index) => {
                                const productCode = product.item?.code || product.code;
                                return (
                                    <ProductCard
                                        key={productCode || index}
                                        product={product}
                                        role={role}
                                        onRemove={(product) => showConfirmationDialog(product, "product")}
                                        onEdit={handleEditProduct}
                                        isRemoving={removingProduct === productCode}
                                        isEditing={
                                            editingProduct &&
                                            (editingProduct.item?.code || editingProduct.code) === productCode
                                        }
                                    />
                                );
                            })}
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
