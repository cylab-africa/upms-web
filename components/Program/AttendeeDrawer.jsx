import { Add } from "@mui/icons-material";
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
    MenuItem,
    Select,
    TextField,
    Typography,
} from "@mui/material";
import React, { useState } from "react";
import { useUpdateBeneficiarySubsidyMutation } from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";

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
        </Box>
    </Box>
);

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

    // Use the RTK mutation hook directly
    const [updateBeneficiarySubsidy, { isLoading: isUpdating }] =
        useUpdateBeneficiarySubsidyMutation();

    // Get codes of products that already have subsidies
    const selectedProductCodes =
        selectedRow?.subsidies?.map((subsidy) => subsidy.item.code) || [];

    // Handle updating newProducts state
    const handleNewProductChange = (index, field, value) => {
        const updatedProducts = [...newProducts];
        updatedProducts[index][field] = value;
        setNewProducts(updatedProducts);
    };

    // Handle adding a new product field
    const handleAddNewProductField = () => {
        // Filter out products already in subsidies or in newProducts
        const availableProductCodes = [
            ...selectedProductCodes,
            ...newProducts.map((p) => p.productCode),
        ];
        const availableProducts =
            program?.products?.filter(
                (p) => !availableProductCodes.includes(p.code)
            ) || [];

        if (availableProducts.length > 0) {
            setNewProducts([...newProducts, { productCode: "", discount: 0 }]);
        }
    };

    // Handle removing a product field
    const handleRemoveNewProductField = (index) => {
        const updatedProducts = [...newProducts];
        updatedProducts.splice(index, 1);
        setNewProducts(updatedProducts);
    };

    // Improved version of handleSaveWithNewProducts
    const handleSaveWithNewProducts = async () => {
        try {
            // Get valid products (with product code selected)
            const validProducts = newProducts.filter(
                (product) => product.productCode && product.discount >= 0
            );

            // Create a complete array of subsidies to send to the API
            let allSubsidiesToSend = [...selectedRow.subsidies];

            // Add new subsidies directly to the array
            for (const product of validProducts) {
                const productDetails = program.products.find(
                    (p) => p.code === product.productCode
                );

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

            // Format for API request
            const formattedSubsidies = allSubsidiesToSend.map((subsidy) => ({
                item: {
                    code: subsidy.item.code,
                    name: subsidy.item.name,
                },
                percentage: subsidy.percentage,
            }));

            // Log the request for debugging
            console.log("Request payload:", {
                programId: program._id,
                uin: selectedRow.uin,
                vid: selectedRow.vid || "",
                subsidies: formattedSubsidies,
            });

            // Call the API directly using the RTK mutation
            const result = await updateBeneficiarySubsidy({
                id: program._id,
                body: {
                    programId: program._id,
                    uin: selectedRow.uin,
                    vid: selectedRow.vid || "",
                    subsidies: formattedSubsidies,
                },
            }).unwrap();

            // Success notification
            NotificationManager.notify({
                message:
                    result.message ||
                    "Beneficiary subsidies updated successfully!",
                type: "success",
            });

            // Reset state and close drawer
            setNewProducts([]);
            handleDrawerClose();
        } catch (error) {
            console.error("Error updating subsidies:", error);
            NotificationManager.notify({
                message:
                    error?.data?.message ||
                    "Error updating beneficiary subsidies!",
                type: "error",
            });
        }
    };

    // Close drawer handler that also resets the new products state
    const handleClose = () => {
        setNewProducts([]);
        handleDrawerClose();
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
                            onClick={handleClose}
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
                            Personal Information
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

                        {/* New Products Form Fields */}
                        {newProducts.map((product, index) => (
                            <Fade in={true} key={index}>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 2,
                                        mb: 2,
                                        mt: 3,
                                    }}
                                >
                                    <FormControl
                                        variant="outlined"
                                        required
                                        sx={{ flex: 3 }}
                                        size="small"
                                    >
                                        <Select
                                            value={product.productCode}
                                            onChange={(e) =>
                                                handleNewProductChange(
                                                    index,
                                                    "productCode",
                                                    e.target.value
                                                )
                                            }
                                            displayEmpty
                                        >
                                            <MenuItem disabled value="">
                                                Select a product
                                            </MenuItem>
                                            {program?.products
                                                ?.filter(
                                                    (availableProduct) =>
                                                        // Not already in subsidies
                                                        !selectedProductCodes.includes(
                                                            availableProduct.code
                                                        ) &&
                                                        // Not in other new product rows (except this one)
                                                        !newProducts
                                                            .filter(
                                                                (p, i) =>
                                                                    i !==
                                                                        index &&
                                                                    p.productCode
                                                            )
                                                            .map(
                                                                (p) =>
                                                                    p.productCode
                                                            )
                                                            .includes(
                                                                availableProduct.code
                                                            )
                                                )
                                                .map((availableProduct) => (
                                                    <MenuItem
                                                        key={
                                                            availableProduct.code
                                                        }
                                                        value={
                                                            availableProduct.code
                                                        }
                                                    >
                                                        {availableProduct.name}
                                                    </MenuItem>
                                                ))}
                                        </Select>
                                    </FormControl>

                                    <FormControl
                                        variant="outlined"
                                        sx={{ flex: 1 }}
                                    >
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
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        %
                                                    </InputAdornment>
                                                ),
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
                                        onClick={() =>
                                            handleRemoveNewProductField(index)
                                        }
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </Box>
                            </Fade>
                        ))}

                        {/* Add Product FAB button */}
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "flex-end",
                                alignItems: "center",
                                mb: 2,
                                py: 2,
                            }}
                        >
                            <Fab
                                size="small"
                                color="primary"
                                aria-label="add product"
                                onClick={handleAddNewProductField}
                                disabled={
                                    // Disable if no more products available to add
                                    program?.products?.filter(
                                        (p) =>
                                            !selectedProductCodes.includes(
                                                p.code
                                            ) &&
                                            !newProducts
                                                .map((np) => np.productCode)
                                                .includes(p.code)
                                    )?.length === 0
                                }
                            >
                                <Add />
                            </Fab>
                        </Box>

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
                                    isUpdating ||
                                    (selectedRow.subsidies.length === 0 &&
                                        newProducts.filter((p) => p.productCode)
                                            .length === 0)
                                }
                                sx={{ px: 4 }}
                                onClick={handleSaveWithNewProducts}
                            >
                                {isLoading || isUpdating ? (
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
