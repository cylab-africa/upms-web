import { Add } from "@mui/icons-material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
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
    Input,
    InputAdornment,
    LinearProgress,
    MenuItem,
    Paper,
    Select,
    TextField,
    Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";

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
                Product Code: {subsidy.item.code}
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
            <Box>
                <IconButton
                    onClick={() => handleRemoveSubsidy(subsidy._id)}
                    color="error"
                    size="small"
                >
                    <DeleteIcon />
                </IconButton>
            </Box>

            {/* <Box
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
            </Box> */}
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
    // State to track whether to show the form
    const [showProductForm, setShowProductForm] = useState(false);

    // Filter out products that are already selected
    const unselectedProducts = availableProducts.filter(
        (product) => !selectedProductCodes.includes(product.code)
    );

    // Set default product when component mounts or when unselected products change
    useEffect(() => {
        if (unselectedProducts.length > 0 && showProductForm) {
            setNewProductCode(unselectedProducts[0].code);
        }
    }, [unselectedProducts, showProductForm]);

    const addProductField = () => {
        setShowProductForm(true);
    };

    const handleAddProduct = () => {
        // setShowProductForm(true);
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
                // Hide the form if no more products to add
                setShowProductForm(false);
            }
        }
    };

    const allProductsAdded = unselectedProducts.length === 0;

    return (
        <Box>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                    py: 2,
                }}
            >
                <Typography variant="subtitle2">Add Product</Typography>
                <Fab
                    size="small"
                    color="primary"
                    aria-label="add product"
                    // disabled={allProductsAdded || !newProductCode}
                    onClick={addProductField}
                    // onClick={handleAddProduct}
                    disabled={allProductsAdded}
                >
                    <Add />
                </Fab>
            </Box>

            {showProductForm && (
                <Fade in={showProductForm}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        <FormControl
                            variant="outlined"
                            required
                            sx={{ flex: 3 }}
                            size="small"
                        >
                            <Select
                                value={newProductCode}
                                onChange={(e) =>
                                    setNewProductCode(e.target.value)
                                }
                                displayEmpty
                                disabled={allProductsAdded}
                            >
                                <MenuItem disabled value="">
                                    Select a product
                                </MenuItem>
                                {unselectedProducts.map((product) => (
                                    <MenuItem
                                        key={product.code}
                                        value={product.code}
                                    >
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
                                onChange={(e) =>
                                    setNewDiscount(Number(e.target.value))
                                }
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

                        <IconButton
                            type="button"
                            variant="contained"
                            color="primary"
                            disabled={allProductsAdded || !newProductCode}
                            onClick={handleAddProduct}
                            // startIcon={<Add />}
                        >
                            <Add/>
                        </IconButton>
                    </Box>
                </Fade>
            )}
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
