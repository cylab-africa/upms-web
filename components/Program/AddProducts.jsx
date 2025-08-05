import { Add, Delete } from "@mui/icons-material";
import {
    Box,
    Button,
    Grid,
    IconButton,
    LinearProgress,
    TextField,
    Paper,
    Fade,
    Fab,
    InputAdornment,
    Typography,
} from "@mui/material";
import React, { useState } from "react";
import { useUpdateProgramProductsMutation } from "../../lib/features/program/programApi";
import NotificationManager from "../../lib/NotificationManager";

const AddProduct = ({ programId, eventDetails }) => {
    const [products, setProducts] = useState([{ code: "", name: "", percentage: 0 }]);
    const [showProductForm, setShowProductForm] = useState(false);

    // RTK Query mutation hook
    const [updateProgramProducts, { isLoading: isSubmitting }] = useUpdateProgramProductsMutation();

    const handleProductChange = (index, field, value) => {
        const updatedProducts = [...products];

        // Handle percentage as number
        if (field === "percentage") {
            updatedProducts[index][field] = Number(value);
        } else {
            updatedProducts[index][field] = value;
        }

        setProducts(updatedProducts);
    };

    const addProductField = () => {
        if (!showProductForm) {
            setShowProductForm(true);
        } else {
            setProducts([...products, { code: "", name: "", percentage: 0 }]);
        }
    };

    const removeProductField = (index) => {
        if (products.length === 1) {
            // If it's the last product, just hide the form instead of removing it
            setShowProductForm(false);
            setProducts([{ code: "", name: "", percentage: 0 }]); // Reset to initial state
            return;
        }
        const updatedProducts = [...products];
        updatedProducts.splice(index, 1);
        setProducts(updatedProducts);
    };

    const validateProducts = (products) => {
        const errors = [];

        products.forEach((product, index) => {
            if (!product.code.trim()) {
                errors.push(`Product ${index + 1}: Code is required`);
            }
            if (!product.name.trim()) {
                errors.push(`Product ${index + 1}: Name is required`);
            }
            if (product.percentage < 0 || product.percentage > 100) {
                errors.push(`Product ${index + 1}: Percentage must be between 0 and 100`);
            }
        });

        return errors;
    };

    const handleFormSubmission = async (event) => {
        event.preventDefault();

        // Filter out empty products
        const validProducts = products.filter((p) => p.code.trim() && p.name.trim());

        if (validProducts.length === 0) {
            NotificationManager.notify({
                message: "Please add at least one valid product with name and code",
                type: "error",
            });
            return;
        }

        // Validate products
        const validationErrors = validateProducts(validProducts);
        if (validationErrors.length > 0) {
            NotificationManager.notify({
                message: validationErrors.join("; "),
                type: "error",
            });
            return;
        }

        try {
            // Get existing products from eventDetails
            const existingProducts = eventDetails?.products || [];

            // Ensure existing products are in the correct format
            const normalizedExistingProducts = existingProducts.map((product) => {
                // Check if product is already in the new format
                if (product.item && typeof product.item === "object" && product.item.code && product.item.name) {
                    return {
                        item: {
                            code: product.item.code,
                            name: product.item.name,
                        },
                        percentage: product.percentage || 0,
                    };
                }

                // Handle old format or direct product objects
                return {
                    item: {
                        code: product.code || product.item?.code,
                        name: product.name || product.item?.name,
                    },
                    percentage: product.percentage || 0,
                };
            });

            // Convert new products to the required format
            const newProductsFormatted = validProducts.map((product) => ({
                item: {
                    code: product.code.trim(),
                    name: product.name.trim(),
                },
                percentage: Number(product.percentage) || 0,
            }));

            // Combine existing products with new products
            const combinedProducts = [...normalizedExistingProducts, ...newProductsFormatted];

            // Remove duplicates based on product code (keep the newer entry)
            const uniqueProducts = combinedProducts.reduce((unique, product) => {
                const productCode = product.item.code;
                const existingIndex = unique.findIndex((p) => p.item.code === productCode);

                if (existingIndex >= 0) {
                    // Replace existing with newer entry
                    unique[existingIndex] = product;
                } else {
                    unique.push(product);
                }
                return unique;
            }, []);

            // Make sure we're sending the data in the exact format expected
            const payload = {
                id: programId,
                products: uniqueProducts, // This will be mapped to products in the API
            };

            const result = await updateProgramProducts(payload).unwrap();

            // Reset form
            setProducts([{ code: "", name: "", percentage: 0 }]);
            setShowProductForm(false);

            NotificationManager.notify({
                message: result?.message || "Products added successfully",
                type: "success",
            });
        } catch (error) {
            console.error("Error adding products:", error);
            console.error("Error details:", error?.data);

            NotificationManager.notify({
                message: error?.data?.message || error?.message || "Error adding products",
                type: "error",
            });
        }
    };

    const isFormValid = () => {
        return products.every((p) => p.code.trim() && p.name.trim() && p.percentage >= 0 && p.percentage <= 100);
    };

    return (
        <Box component="form" onSubmit={handleFormSubmission} sx={{ position: "relative", pb: 8 }}>
            {/* Form content */}
            {showProductForm && (
                <Fade in={showProductForm}>
                    <Paper elevation={0} sx={{ p: 2, mb: 2 }}>
                        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                            Add new products with their default discount percentages
                        </Typography>

                        {products.map((product, index) => (
                            <Grid container spacing={2} key={index} sx={{ mb: index < products.length - 1 ? 2 : 0 }}>
                                <Grid item xs={4}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Product Name"
                                        value={product.name}
                                        onChange={(e) => handleProductChange(index, "name", e.target.value)}
                                        disabled={isSubmitting}
                                        required
                                        error={product.name.length > 0 && product.name.trim().length === 0}
                                        helperText={
                                            product.name.length > 0 && product.name.trim().length === 0
                                                ? "Product name cannot be empty"
                                                : ""
                                        }
                                    />
                                </Grid>
                                <Grid item xs={3}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Product Code"
                                        value={product.code}
                                        onChange={(e) =>
                                            handleProductChange(index, "code", e.target.value.toUpperCase())
                                        }
                                        disabled={isSubmitting}
                                        required
                                        error={product.code.length > 0 && product.code.trim().length === 0}
                                        helperText={
                                            product.code.length > 0 && product.code.trim().length === 0
                                                ? "Product code cannot be empty"
                                                : ""
                                        }
                                    />
                                </Grid>
                                <Grid item xs={3}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Discount"
                                        type="number"
                                        value={product.percentage}
                                        onChange={(e) => handleProductChange(index, "percentage", e.target.value)}
                                        disabled={isSubmitting}
                                        required
                                        InputProps={{
                                            endAdornment: <InputAdornment position="end">%</InputAdornment>,
                                            inputProps: {
                                                min: 0,
                                                max: 100,
                                                step: 1,
                                            },
                                        }}
                                        error={product.percentage < 0 || product.percentage > 100}
                                        helperText={
                                            product.percentage < 0 || product.percentage > 100
                                                ? "Must be between 0-100"
                                                : ""
                                        }
                                    />
                                </Grid>
                                <Grid
                                    item
                                    xs={2}
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => removeProductField(index)}
                                        disabled={isSubmitting}
                                        title="Remove product"
                                    >
                                        <Delete />
                                    </IconButton>
                                </Grid>
                            </Grid>
                        ))}

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                mt: 2,
                            }}
                        >
                            <Button
                                variant="contained"
                                type="submit"
                                disabled={isSubmitting || !isFormValid()}
                                startIcon={<Add />}
                            >
                                {isSubmitting ? "Adding..." : "Add Products"}
                            </Button>
                        </Box>
                    </Paper>
                </Fade>
            )}

            {isSubmitting && <LinearProgress sx={{ width: "100%", height: "5px", mt: 1 }} />}

            {/* Floating FAB button */}
            <Box
                sx={{
                    position: "fixed",
                    bottom: 24,
                    right: 24,
                    zIndex: 1000,
                }}
            >
                <Fab
                    size="medium"
                    color="primary"
                    aria-label="add product"
                    onClick={addProductField}
                    disabled={isSubmitting}
                >
                    <Add />
                </Fab>
            </Box>
        </Box>
    );
};

export default AddProduct;
