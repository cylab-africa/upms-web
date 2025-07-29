import { Add } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import {
    Box,
    Button,
    CircularProgress,
    Divider,
    Drawer,
    Fab,
    Fade,
    FormControl,
    IconButton,
    InputAdornment,
    MenuItem,
    Select,
    TextField,
    Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectCurrentRole } from "../../lib/features/auth/authSlice";
import { useUpdateBeneficiarySubsidyMutation } from "../../lib/features/program/programApi";
import NotificationManager from "../../lib/NotificationManager";

// Updated DetailRow component to support editing
const DetailRow = ({ label, value, isEditing, onEdit, onSave, onChange, type = "text" }) => {
    const [editValue, setEditValue] = useState(value);

    const userRole = useSelector(selectCurrentRole);

    useEffect(() => {
        setEditValue(value);
    }, [value]);

    const handleSave = () => {
        onSave(editValue);
    };

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                py: 1,
                gap: 2,
            }}
        >
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 80 }}>
                {label}:
            </Typography>
            <Box sx={{ flex: 1, display: "flex", alignItems: "center", gap: 1 }}>
                {isEditing ? (
                    type === "select" ? (
                        <FormControl size="small" sx={{ flex: 1 }}>
                            <Select value={editValue} onChange={(e) => setEditValue(e.target.value)}>
                                <MenuItem value="male">Male</MenuItem>
                                <MenuItem value="female">Female</MenuItem>
                                <MenuItem value="other">Other</MenuItem>
                            </Select>
                        </FormControl>
                    ) : (
                        <TextField
                            size="small"
                            type={type}
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            sx={{ flex: 1 }}
                            autoFocus
                        />
                    )
                ) : (
                    <Typography variant="body2" sx={{ flex: 1 }}>
                        {value || "Not provided"}
                    </Typography>
                )}
                {userRole !== "viewer" && userRole !== "coordinator" && (
                    <IconButton size="small" color="primary" onClick={isEditing ? handleSave : onEdit}>
                        {isEditing ? <SaveIcon fontSize="small" /> : <EditIcon fontSize="small" />}
                    </IconButton>
                )}
            </Box>
        </Box>
    );
};

const SubsidyCard = ({ subsidy, handleEditSubsidy, handleRemoveSubsidy, onSaveSubsidy }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [discountValue, setDiscountValue] = useState(subsidy.percentage);

    // Update discount value if subsidy changes from parent
    useEffect(() => {
        setDiscountValue(subsidy.percentage);
    }, [subsidy.percentage]);

    const handleEditToggle = async () => {
        if (isEditing) {
            // Call the API endpoint directly
            await handleEditSubsidy(subsidy._id, "percentage", discountValue);
        }
        setIsEditing(!isEditing);
    };

    return (
        <Box
            sx={{
                borderRadius: 1,
                py: 2,
                borderBottom: "1px solid",
                borderColor: "divider",
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 1.5,
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Typography variant="body2" color="text.secondary">
                        Name:
                    </Typography>
                    <Typography variant="subtitle2" sx={{ flex: 1 }}>
                        {subsidy.item.name}
                    </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary">
                    {/* Product Code: {subsidy.item.code} */}
                </Typography>
            </Box>

            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                    }}
                >
                    <Typography variant="body2" color="text.secondary">
                        Discount:
                    </Typography>
                    {isEditing ? (
                        <FormControl sx={{ flex: 1 }}>
                            <TextField
                                type="number"
                                size="small"
                                value={discountValue}
                                onChange={(e) => setDiscountValue(Number(e.target.value))}
                                sx={{ width: "120px" }}
                                InputProps={{
                                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
                                    inputProps: {
                                        min: 0,
                                        max: 100,
                                    },
                                }}
                            />
                        </FormControl>
                    ) : (
                        <Typography variant="body2">{subsidy.percentage}%</Typography>
                    )}
                </Box>
                <Box sx={{ display: "flex", gap: 1 }}>
                    <IconButton onClick={handleEditToggle} color="primary" size="small">
                        {isEditing ? <SaveIcon /> : <EditIcon />}
                    </IconButton>
                    <IconButton onClick={() => handleRemoveSubsidy(subsidy._id)} color="error" size="small">
                        <DeleteIcon />
                    </IconButton>
                </Box>
            </Box>
        </Box>
    );
};

const AttendeeDrawer = ({
    isDrawerOpen,
    handleDrawerClose,
    selectedRow,
    program,
    handleEditSubsidy,
    handleRemoveSubsidy,
    isLoading,
}) => {
    // Track new products that are being added
    const [newProducts, setNewProducts] = useState([]);
    const [showNewProductForm, setShowNewProductForm] = useState(false);

    // Personal information editing states
    const [editingPersonalInfo, setEditingPersonalInfo] = useState({
        fullName: false,
        email: false,
        phoneNumber: false,
        gender: false,
        school: false,
        imageUrl: false,
        uin: false,
        vid: false,
    });

    // Personal information values
    const [personalInfo, setPersonalInfo] = useState({
        fullName: "",
        email: "",
        phoneNumber: "",
        gender: "",
        school: "",
        imageUrl: "",
        uin: "",
        vid: "",
    });

    // Update personal info when selectedRow changes
    useEffect(() => {
        if (selectedRow) {
            setPersonalInfo({
                fullName: selectedRow.fullName || "",
                email: selectedRow.email || "",
                phoneNumber: selectedRow.phoneNumber || "",
                gender: selectedRow.gender || "",
                school: selectedRow.school || "",
                imageUrl: selectedRow.imageUrl || "",
                uin: selectedRow.uin || "",
                vid: selectedRow.vid || "",
            });
        }
    }, [selectedRow]);

    // Use the RTK mutation hook directly
    const [updateBeneficiarySubsidy, { isLoading: isUpdating }] = useUpdateBeneficiarySubsidyMutation();

    // Get codes of products that already have subsidies
    const selectedProductCodes = selectedRow?.subsidies?.map((subsidy) => subsidy.item.code) || [];

    // Track edited subsidies to ensure they're saved properly
    const [editedSubsidies, setEditedSubsidies] = useState({});

    // Handle personal information editing
    const handleEditPersonalInfo = (field) => {
        setEditingPersonalInfo((prev) => ({
            ...prev,
            [field]: true,
        }));
    };

    const handleSavePersonalInfo = async (field, value) => {
        try {
            // Update the personal info state
            const updatedPersonalInfo = {
                ...personalInfo,
                [field]: value,
            };
            setPersonalInfo(updatedPersonalInfo);

            // Call the API to update the beneficiary information
            await updateBeneficiarySubsidy({
                id: program._id,
                body: {
                    programId: program._id,
                    uin: updatedPersonalInfo.uin,
                    vid: updatedPersonalInfo.vid,
                    fullName: updatedPersonalInfo.fullName,
                    email: updatedPersonalInfo.email,
                    phoneNumber: updatedPersonalInfo.phoneNumber,
                    gender: updatedPersonalInfo.gender,
                    school: updatedPersonalInfo.school,
                    imageUrl: updatedPersonalInfo.imageUrl,
                    subsidies: selectedRow.subsidies.map((subsidy) => ({
                        item: {
                            code: subsidy.item.code,
                            name: subsidy.item.name,
                        },
                        percentage: Number(subsidy.percentage),
                    })),
                },
            }).unwrap();

            // Success notification
            NotificationManager.notify({
                message: `${field.charAt(0).toUpperCase() + field.slice(1)} updated successfully!`,
                type: "success",
            });

            // Stop editing
            setEditingPersonalInfo((prev) => ({
                ...prev,
                [field]: false,
            }));
        } catch (error) {
            console.error(`Error updating ${field}:`, error);
            NotificationManager.notify({
                message: error?.data?.message || `Error updating ${field}!`,
                type: "error",
            });
        }
    };

    // Handle updating newProducts state
    const handleNewProductChange = (index, field, value) => {
        const updatedProducts = [...newProducts];
        updatedProducts[index][field] = value;
        setNewProducts(updatedProducts);
    };

    // Handle adding a new product field
    const handleAddNewProductField = () => {
        // Filter out products already in subsidies or in newProducts
        const availableProductCodes = [...selectedProductCodes, ...newProducts.map((p) => p.productCode)];
        const availableProducts = program?.products?.filter((p) => !availableProductCodes.includes(p.code)) || [];

        if (availableProducts.length > 0) {
            setNewProducts([...newProducts, { productCode: "", discount: 0 }]);
            setShowNewProductForm(true);
        }
    };

    // Handle removing a product field
    const handleRemoveNewProductField = (index) => {
        const updatedProducts = [...newProducts];
        updatedProducts.splice(index, 1);
        setNewProducts(updatedProducts);

        // Hide the form if no new products
        if (updatedProducts.length === 0) {
            setShowNewProductForm(false);
        }
    };

    // Check if there are more products available to add
    const hasMoreProductsToAdd = Boolean(
        program?.products?.filter(
            (p) => !selectedProductCodes.includes(p.code) && !newProducts.map((np) => np.productCode).includes(p.code)
        )?.length
    );

    // Improved version of handleSaveWithNewProducts
    const handleSaveWithNewProducts = async () => {
        try {
            // Get valid products (with product code selected)
            const validProducts = newProducts.filter((product) => product.productCode && product.discount >= 0);

            // Create a complete array of subsidies to send to the API
            // Note: We're using the current state of subsidies, which includes any edits
            let allSubsidiesToSend = [...selectedRow.subsidies];

            // Add new subsidies directly to the array
            for (const product of validProducts) {
                const productDetails = program.products.find((p) => p.code === product.productCode);

                if (productDetails) {
                    // Create a subsidy object
                    allSubsidiesToSend.push({
                        item: {
                            code: productDetails.code,
                            name: productDetails.name,
                        },
                        percentage: Number(product.discount),
                    });
                }
            }

            // Format for API request, applying any edited values
            const formattedSubsidies = allSubsidiesToSend.map((subsidy) => {
                // Check if this subsidy has been edited
                const editedValues = editedSubsidies[subsidy._id];

                return {
                    item: {
                        code: subsidy.item.code,
                        name: subsidy.item.name,
                    },
                    // Use the edited percentage if available, otherwise use the original
                    percentage:
                        editedValues?.percentage !== undefined
                            ? Number(editedValues.percentage)
                            : Number(subsidy.percentage),
                };
            });

            // Call the API directly using the RTK mutation
            const result = await updateBeneficiarySubsidy({
                id: program._id,
                body: {
                    programId: program._id,
                    uin: personalInfo.uin,
                    vid: personalInfo.vid,
                    subsidies: formattedSubsidies,
                },
            }).unwrap();

            // Success notification
            NotificationManager.notify({
                message: result.message || "Beneficiary subsidies updated successfully!",
                type: "success",
            });

            // Reset state and close drawer
            setNewProducts([]);
            setEditedSubsidies({});
            setShowNewProductForm(false);
            handleDrawerClose();
        } catch (error) {
            console.error("Error updating subsidies:", error);
            NotificationManager.notify({
                message: error?.data?.message || "Error updating beneficiary subsidies!",
                type: "error",
            });
        }
    };

    // Close drawer handler that also resets the new products state
    const handleClose = () => {
        // Check if any changes were made but not saved
        const hasUnsavedChanges = newProducts.length > 0 || Object.values(editingPersonalInfo).some(Boolean);

        if (hasUnsavedChanges) {
            // Optionally show a confirmation dialog here
            if (window.confirm("You have unsaved changes. Are you sure you want to close?")) {
                setNewProducts([]);
                setShowNewProductForm(false);
                setEditingPersonalInfo({
                    fullName: false,
                    email: false,
                    phoneNumber: false,
                    gender: false,
                    school: false,
                    imageUrl: false,
                    uin: false,
                    vid: false,
                });
                handleDrawerClose();
            }
        } else {
            setNewProducts([]);
            setShowNewProductForm(false);
            setEditingPersonalInfo({
                fullName: false,
                email: false,
                phoneNumber: false,
                gender: false,
                school: false,
                imageUrl: false,
                uin: false,
                vid: false,
            });
            handleDrawerClose();
        }
    };

    return (
        <Drawer
            open={isDrawerOpen}
            onClose={handleClose}
            anchor="right"
            variant="temporary"
            PaperProps={{
                sx: { width: "25%" },
            }}
        >
            {selectedRow && (
                <Box
                    sx={{
                        position: "relative",
                        height: "100%",
                    }}
                >
                    <Box
                        sx={{
                            px: 3,
                            py: 1.5,
                            backgroundColor: "primary.main",
                            color: "primary.contrastText",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                        }}
                    >
                        <Typography variant="h6">Students Details</Typography>
                        <IconButton onClick={handleClose} sx={{ color: "inherit" }}>
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    <Box
                        sx={{
                            p: 3,
                            height: "calc(100vh - 64px)",
                            overflowY: "auto",
                            pb: 10, // Add padding at bottom for FAB button
                        }}
                    >
                        <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 600 }}>
                            Personal Information
                        </Typography>

                        <DetailRow
                            label="Full Name"
                            value={personalInfo.fullName}
                            isEditing={editingPersonalInfo.fullName}
                            onEdit={() => handleEditPersonalInfo("fullName")}
                            onSave={(value) => handleSavePersonalInfo("fullName", value)}
                        />

                        <DetailRow
                            label="Email"
                            value={personalInfo.email}
                            isEditing={editingPersonalInfo.email}
                            onEdit={() => handleEditPersonalInfo("email")}
                            onSave={(value) => handleSavePersonalInfo("email", value)}
                            type="email"
                        />

                        <DetailRow
                            label="Phone"
                            value={personalInfo.phoneNumber}
                            isEditing={editingPersonalInfo.phoneNumber}
                            onEdit={() => handleEditPersonalInfo("phoneNumber")}
                            onSave={(value) => handleSavePersonalInfo("phoneNumber", value)}
                            type="tel"
                        />

                        <DetailRow
                            label="Gender"
                            value={personalInfo.gender}
                            isEditing={editingPersonalInfo.gender}
                            onEdit={() => handleEditPersonalInfo("gender")}
                            onSave={(value) => handleSavePersonalInfo("gender", value)}
                            type="select"
                        />

                        <DetailRow
                            label="School"
                            value={personalInfo.school}
                            isEditing={editingPersonalInfo.school}
                            onEdit={() => handleEditPersonalInfo("school")}
                            onSave={(value) => handleSavePersonalInfo("school", value)}
                        />

                        <DetailRow
                            label="UIN"
                            value={personalInfo.uin}
                            isEditing={editingPersonalInfo.uin}
                            onEdit={() => handleEditPersonalInfo("uin")}
                            onSave={(value) => handleSavePersonalInfo("uin", value)}
                        />

                        <DetailRow
                            label="VID"
                            value={personalInfo.vid}
                            isEditing={editingPersonalInfo.vid}
                            onEdit={() => handleEditPersonalInfo("vid")}
                            onSave={(value) => handleSavePersonalInfo("vid", value)}
                        />

                        <Divider sx={{ my: 2.5 }} />

                        {/* Product Information */}
                        <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 600 }}>
                            Product Information
                        </Typography>

                        {/* Current Subsidies */}
                        {selectedRow.subsidies.length > 0 ? (
                            <Box>
                                {selectedRow.subsidies?.map((subsidy) => (
                                    <SubsidyCard
                                        key={subsidy._id}
                                        subsidy={subsidy}
                                        handleEditSubsidy={handleEditSubsidy}
                                        handleRemoveSubsidy={handleRemoveSubsidy}
                                        onSaveSubsidy={handleSaveWithNewProducts}
                                    />
                                ))}
                            </Box>
                        ) : (
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                No products found
                            </Typography>
                        )}

                        {/* New Products Form Fields */}
                        {showNewProductForm && (
                            <Box sx={{ borderColor: "divider", marginTop: 3 }}>
                                {newProducts.map((product, index) => (
                                    <Fade in={true} key={index}>
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 2,
                                                mb: 2,
                                            }}
                                        >
                                            <FormControl variant="outlined" required sx={{ flex: 3 }} size="small">
                                                <Select
                                                    value={product.productCode}
                                                    onChange={(e) =>
                                                        handleNewProductChange(index, "productCode", e.target.value)
                                                    }
                                                    displayEmpty
                                                >
                                                    <MenuItem disabled value="">
                                                        Select product
                                                    </MenuItem>
                                                    {program?.products
                                                        ?.filter(
                                                            (availableProduct) =>
                                                                // Not already in subsidies
                                                                !selectedProductCodes.includes(availableProduct.code) &&
                                                                // Not in other new product rows (except this one)
                                                                !newProducts
                                                                    .filter((p, i) => i !== index && p.productCode)
                                                                    .map((p) => p.productCode)
                                                                    .includes(availableProduct.code)
                                                        )
                                                        .map((availableProduct) => (
                                                            <MenuItem
                                                                key={availableProduct.code}
                                                                value={availableProduct.code}
                                                            >
                                                                {availableProduct.name}
                                                            </MenuItem>
                                                        ))}
                                                </Select>
                                            </FormControl>

                                            <FormControl variant="outlined" sx={{ flex: 1 }}>
                                                <TextField
                                                    size="small"
                                                    fullWidth
                                                    label="Discount"
                                                    value={product.discount}
                                                    onChange={(e) =>
                                                        handleNewProductChange(
                                                            index,
                                                            "discount",
                                                            Number(e.target.value)
                                                        )
                                                    }
                                                    InputProps={{
                                                        endAdornment: <InputAdornment position="end">%</InputAdornment>,
                                                        inputProps: {
                                                            min: 0,
                                                            max: 100,
                                                        },
                                                    }}
                                                />
                                            </FormControl>

                                            <IconButton
                                                color="error"
                                                size="small"
                                                onClick={() => handleRemoveNewProductField(index)}
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </Box>
                                    </Fade>
                                ))}

                                {/* Save Button for new products */}
                                {newProducts.length > 0 && (
                                    <Box
                                        sx={{
                                            pt: 2,
                                            borderColor: "divider",
                                            display: "flex",
                                        }}
                                    >
                                        <Button
                                            variant="contained"
                                            disabled={
                                                isLoading ||
                                                isUpdating ||
                                                newProducts.filter((p) => p.productCode).length === 0
                                            }
                                            sx={{ px: 4 }}
                                            onClick={handleSaveWithNewProducts}
                                        >
                                            {isLoading || isUpdating ? (
                                                <CircularProgress size={24} color="inherit" />
                                            ) : (
                                                "Save Changes"
                                            )}
                                        </Button>
                                    </Box>
                                )}
                            </Box>
                        )}
                    </Box>

                    {/* Fixed Fab button at the bottom */}
                    {hasMoreProductsToAdd && (
                        <Box
                            sx={{
                                position: "absolute",
                                bottom: 16,
                                right: 16,
                                zIndex: 1,
                            }}
                        >
                            <Fab
                                size="medium"
                                color="primary"
                                aria-label="add product"
                                onClick={handleAddNewProductField}
                            >
                                <Add />
                            </Fab>
                        </Box>
                    )}
                </Box>
            )}
        </Drawer>
    );
};

export default AttendeeDrawer;
