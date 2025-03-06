import { Add, Delete } from "@mui/icons-material";
import {
    Box,
    Button,
    Grid,
    IconButton,
    LinearProgress,
    TextField,
    Typography,
    Paper,
    Fade,
    Fab,
} from "@mui/material";
import React, { useState } from "react";
import { useUpdateProgramProductsMutation } from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";

const AddProduct = ({ programId, eventDetails }) => {
    const [products, setProducts] = useState([{ code: "", name: "" }]);
    const [showProductForm, setShowProductForm] = useState(false);

    // RTK Query mutation hook
    const [updateProgramProducts, { isLoading: isSubmitting }] =
        useUpdateProgramProductsMutation();

    const handleProductChange = (index, field, value) => {
        const updatedProducts = [...products];
        updatedProducts[index][field] = value;
        setProducts(updatedProducts);
    };

    const addProductField = () => {
        if (!showProductForm) {
            setShowProductForm(true);
        } else {
            setProducts([...products, { code: "", name: "" }]);
        }
    };

    const removeProductField = (index) => {
        if (products.length === 1) {
            // If it's the last product, just hide the form instead of removing it
            setShowProductForm(false);
            return;
        }
        const updatedProducts = [...products];
        updatedProducts.splice(index, 1);
        setProducts(updatedProducts);
    };

    const handleFormSubmission = async (event) => {
        event.preventDefault();

        // Validate products have both code and name
        const validProducts = products.filter(
            (p) => p.code.trim() && p.name.trim()
        );

        if (validProducts.length === 0) {
            NotificationManager.notify({
                message:
                    "Please add at least one valid product with name and code",
                type: "error",
            });
            return;
        }

        try {
            // Get existing products from eventDetails
            const existingProducts = eventDetails?.products || [];

            // Combine existing products with new products
            const combinedProducts = [...existingProducts, ...validProducts];

            // Remove any duplicates based on product code
            const uniqueProducts = combinedProducts.reduce(
                (unique, product) => {
                    // If this is a duplicate, keep the later entry (the new one)
                    const existingIndex = unique.findIndex(
                        (p) => p.code === product.code
                    );
                    if (existingIndex >= 0) {
                        unique[existingIndex] = product;
                    } else {
                        unique.push(product);
                    }
                    return unique;
                },
                []
            );

            // Call the RTK mutation with all products combined
            const result = await updateProgramProducts({
                id: programId,
                items: uniqueProducts,
            }).unwrap();

            // Reset form
            setProducts([{ code: "", name: "" }]);
            setShowProductForm(false);

            NotificationManager.notify({
                message: result.message || "Products added successfully",
                type: "success",
            });
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error adding products",
                type: "error",
            });
            console.error("Error adding products:", error);
        }
    };

    return (
        <Box component="form" onSubmit={handleFormSubmission}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    mb: 2,
                }}
            >
                {/* <Typography variant="subtitle2">Add Products</Typography> */}
                <Fab
                    size="small"
                    color="primary"
                    aria-label="add product"
                    onClick={addProductField}
                    disabled={isSubmitting}
                >
                    <Add />
                </Fab>
            </Box>

            {showProductForm && (
                <Fade in={showProductForm}>
                    <Paper elevation={0} sx={{ p: 2, mb: 2 }}>
                        {products.map((product, index) => (
                            <Grid
                                container
                                spacing={2}
                                key={index}
                                sx={{ mb: index < products.length - 1 ? 2 : 0 }}
                            >
                                <Grid item xs={5}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Product Name"
                                        value={product.name}
                                        onChange={(e) =>
                                            handleProductChange(
                                                index,
                                                "name",
                                                e.target.value
                                            )
                                        }
                                        disabled={isSubmitting}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={5}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Code"
                                        value={product.code}
                                        onChange={(e) =>
                                            handleProductChange(
                                                index,
                                                "code",
                                                e.target.value
                                            )
                                        }
                                        disabled={isSubmitting}
                                        required
                                    />
                                </Grid>
                                <Grid
                                    item
                                    xs={2}
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                    }}
                                >
                                    <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() =>
                                            removeProductField(index)
                                        }
                                        disabled={isSubmitting}
                                    >
                                        <Delete />
                                    </IconButton>
                                    {/* {index === products.length - 1 && (
                                        <IconButton
                                            color="primary"
                                            aria-label="add another product"
                                            onClick={addProductField}
                                            disabled={isSubmitting}
                                            sx={{ ml: 1 }}
                                        >
                                            <Add />
                                        </IconButton>
                                    )} */}
                                </Grid>
                            </Grid>
                        ))}

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "flex-start",
                                mt: 2,
                            }}
                        >
                            <Button
                                variant="contained"
                                type="submit"
                                disabled={
                                    isSubmitting ||
                                    products.some((p) => !p.code || !p.name)
                                }
                                startIcon={<Add />}
                            >
                                Update Products
                            </Button>
                        </Box>
                    </Paper>
                </Fade>
            )}

            {isSubmitting && (
                <LinearProgress sx={{ width: "100%", height: "5px", mt: 1 }} />
            )}
        </Box>
    );
};

export default AddProduct;
