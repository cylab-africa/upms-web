import React, { useState, useEffect } from "react";
import {
    Drawer,
    Box,
    Typography,
    IconButton,
    Divider,
    Button,
    CircularProgress,
    Input,
    TextField,
    FormControl,
    Select,
    MenuItem,
    Tooltip,
    InputAdornment,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";

const DetailRow = ({ label, value }) => (
    <Box
        sx={{
            display: "flex",
            alignItems: "center",
            py: 1,
            gap: 2,
        }}
    >
        <Typography variant="body2" color="text.secondary">
            {label}:
        </Typography>
        <Typography variant="body2" sx={{ flex: 1 }}>
            {value}
        </Typography>
    </Box>
);

const SubsidyCard = ({ subsidy, handleEditSubsidy, handleRemoveSubsidy }) => (
    <Box
        sx={{
            borderRadius: 1,
            px: 2,
            py: 3,
            borderBottom: "1px solid",
            borderColor: "divider",
        }}
    >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1.5 }}>
            <Typography variant="subtitle2" sx={{ flex: 1 }}>
                {subsidy.item.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
                Product Code: {subsidy.item.code}
            </Typography>
            <IconButton
                onClick={() => handleRemoveSubsidy(subsidy._id)}
                color="error"
                size="small"
            >
                <DeleteIcon />
            </IconButton>
        </Box>

        <Box sx={{ display: "flex", gap: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Typography variant="body2" color="text.secondary">
                    Discount:
                </Typography>
                <Input
                    type="number"
                    defaultValue={subsidy.percentage}
                    onChange={(e) =>
                        handleEditSubsidy(
                            subsidy._id,
                            "percentage",
                            e.target.value
                        )
                    }
                    sx={{
                        width: "50px",
                    }}
                    inputProps={{ min: 0, max: 100 }}
                />
                <Typography variant="body2" color="text.secondary">
                    %
                </Typography>
            </Box>

            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    flex: 1,
                }}
            >
                <Typography variant="body2" color="text.secondary">
                    Name:
                </Typography>
                <Input
                    type="text"
                    defaultValue={subsidy.item.name}
                    onChange={(e) =>
                        handleEditSubsidy(
                            subsidy._id,
                            "itemName",
                            e.target.value
                        )
                    }
                />
            </Box>
        </Box>
    </Box>
);

const AddProductForm = ({
    availableProducts,
    onAddProduct,
    selectedProductCodes,
}) => {
    const [newProductCode, setNewProductCode] = useState("");
    const [newDiscount, setNewDiscount] = useState(0);

    // Filter out products that are already selected
    const unselectedProducts = availableProducts.filter(
        (product) => !selectedProductCodes.includes(product.code)
    );

    // Set default product when component mounts
    useEffect(() => {
        if (unselectedProducts.length > 0) {
            setNewProductCode(unselectedProducts[0].code);
        }
    }, []);

    const handleAddProduct = () => {
        if (newProductCode) {
            onAddProduct({
                productCode: newProductCode,
                discount: newDiscount,
            });

            // Reset form
            setNewDiscount(0);
            // Select the next available product if any
            const remainingProducts = unselectedProducts.filter(
                (p) => p.code !== newProductCode
            );
            if (remainingProducts.length > 0) {
                setNewProductCode(remainingProducts[0].code);
            } else {
                setNewProductCode("");
            }
        }
    };

    const allProductsAdded = unselectedProducts.length === 0;

    return (
        <Box sx={{ mt: 2, mb: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 2 }}>
                Add Product
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <FormControl
                    variant="outlined"
                    required
                    sx={{ flex: 3 }}
                    size="small"
                >
                    <Select
                        value={newProductCode}
                        onChange={(e) => setNewProductCode(e.target.value)}
                        displayEmpty
                        disabled={allProductsAdded}
                    >
                        <MenuItem disabled value="">
                            Select a product
                        </MenuItem>
                        {unselectedProducts.map((product) => (
                            <MenuItem key={product.code} value={product.code}>
                                {product.name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <FormControl variant="outlined" sx={{ flex: 1 }}>
                    <TextField
                        size="small"
                        fullWidth
                        type="number"
                        label="Discount"
                        value={newDiscount}
                        onChange={(e) => setNewDiscount(e.target.value)}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    %
                                </InputAdornment>
                            ),
                            inputProps: { min: 0, max: 100 },
                        }}
                        disabled={allProductsAdded}
                    />
                </FormControl>

                <Tooltip
                    title={
                        allProductsAdded
                            ? "All available products have been added"
                            : "Add product"
                    }
                >
                    <span>
                        <Button
                            type="button"
                            variant="outlined"
                            color="primary"
                            disabled={allProductsAdded || !newProductCode}
                            onClick={handleAddProduct}
                            startIcon={<AddIcon />}
                        >
                            Add
                        </Button>
                    </span>
                </Tooltip>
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
    handleAddSubsidy,
    handleRemoveSubsidy,
    handleSaveChanges,
    isLoading,
}) => {
    // Get all selected product codes from current subsidies
    const selectedProductCodes =
        selectedRow?.subsidies?.map((subsidy) => subsidy.item.code) || [];

    return (
        <Drawer
            open={isDrawerOpen}
            onClose={handleDrawerClose}
            anchor="right"
            variant="temporary"
            PaperProps={{
                sx: { width: "25%" },
            }}
        >
            {selectedRow && (
                <Box>
                    <Box
                        sx={{
                            p: 2,
                            backgroundColor: "primary.main",
                            color: "primary.contrastText",
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                        }}
                    >
                        <IconButton
                            onClick={handleDrawerClose}
                            sx={{ color: "inherit" }}
                        >
                            <CloseIcon />
                        </IconButton>
                        <Typography variant="h6">
                            Beneficiary Details
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            p: 2.5,
                            height: "calc(100vh - 64px)",
                            overflowY: "auto",
                        }}
                    >
                        {/* User Information */}
                        <Typography
                            variant="subtitle1"
                            sx={{ mb: 1.5, fontWeight: 600 }}
                        >
                            Basic Information
                        </Typography>
                        <DetailRow label="UIN" value={selectedRow.uin} />
                        <DetailRow label="VID" value={selectedRow.vid} />

                        <Divider sx={{ my: 2.5 }} />

                        {/* Subsidy Information */}
                        <Typography
                            variant="subtitle1"
                            sx={{ mb: 1.5, fontWeight: 600 }}
                        >
                            Subsidy Information
                        </Typography>

                        {/* Current Subsidies */}
                        {selectedRow.subsidies.length > 0 ? (
                            <Box>
                                {selectedRow.subsidies?.map((subsidy) => (
                                    <SubsidyCard
                                        key={subsidy._id}
                                        subsidy={subsidy}
                                        handleEditSubsidy={handleEditSubsidy}
                                        handleRemoveSubsidy={
                                            handleRemoveSubsidy
                                        }
                                    />
                                ))}
                            </Box>
                        ) : (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mb: 2 }}
                            >
                                No subsidies found
                            </Typography>
                        )}

                        {/* Add New Product Form */}
                        {program?.products && program.products.length > 0 && (
                            <AddProductForm
                                availableProducts={program.products}
                                selectedProductCodes={selectedProductCodes}
                                onAddProduct={handleAddSubsidy}
                            />
                        )}

                        {/* Save Button */}
                        <Box
                            sx={{
                                pt: 2,
                                borderColor: "divider",
                                display: "flex",
                                justifyContent: "flex-end",
                            }}
                        >
                            <Button
                                variant="contained"
                                disabled={
                                    isLoading ||
                                    selectedRow.subsidies.length < 1
                                }
                                sx={{ px: 4 }}
                                onClick={handleSaveChanges}
                            >
                                {isLoading ? (
                                    <CircularProgress
                                        size={24}
                                        color="inherit"
                                    />
                                ) : (
                                    "Save Changes"
                                )}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            )}
        </Drawer>
    );
};

export default AttendeeDrawer;
