import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import {
    Box,
    Divider,
    FormControl,
    IconButton,
    Input,
    InputAdornment,
    LinearProgress,
    MenuItem,
    Select,
    TextField,
    Typography,
    Tooltip,
    Button,
} from "@mui/material";
import { useState, useEffect } from "react";
import { useAppContext } from "../../context/AppContext";
import NotificationManager from "../../lib/NotificationManager";
import {
    useAddBeneficiaryToProgramMutation,
    useGetProgramBeneficiariesQuery,
} from "../../lib/features/program/programSlice";

export default function AddBeneficiaryForm({ programId, program, onClose }) {
    const { setLoading } = useAppContext();

    const [formData, setFormData] = useState({
        uin: "",
        vid: "",
        productSubsidies: [
            {
                productCode: program?.products?.[0]?.code || "",
                discount: 0,
            },
        ],
    });

    // Get all available products
    const availableProducts = program?.products || [];

    // Get the already selected product codes
    const selectedProductCodes = formData.productSubsidies.map(
        (p) => p.productCode
    );

    // Check if all products have been added
    const allProductsAdded =
        selectedProductCodes.length >= availableProducts.length;

    // Get list of unselected products
    const unselectedProducts = availableProducts.filter(
        (product) => !selectedProductCodes.includes(product.code)
    );

    const handleChange = (evt) => {
        setFormData({
            ...formData,
            [evt.target.name]: evt.target.value,
        });
    };

    const handleProductChange = (index, field, value) => {
        const updatedProductSubsidies = [...formData.productSubsidies];
        updatedProductSubsidies[index][field] = value;
        setFormData({
            ...formData,
            productSubsidies: updatedProductSubsidies,
        });
    };

    const addProductSubsidy = () => {
        // Only add if we haven't reached the product limit
        if (!allProductsAdded && unselectedProducts.length > 0) {
            // Default to the first unselected product
            const defaultProductCode = unselectedProducts[0]?.code || "";

            setFormData({
                ...formData,
                productSubsidies: [
                    ...formData.productSubsidies,
                    {
                        productCode: defaultProductCode,
                        discount: 0,
                    },
                ],
            });
        }
    };

    const removeProductSubsidy = (index) => {
        const updatedProductSubsidies = [...formData.productSubsidies];
        updatedProductSubsidies.splice(index, 1);
        setFormData({
            ...formData,
            productSubsidies: updatedProductSubsidies,
        });
    };

    const [addBeneficiaryToProgram, { isLoading: isBeneficiaryLoading }] =
        useAddBeneficiaryToProgramMutation();

    const { refetch } = useGetProgramBeneficiariesQuery(programId);

    const handleFormSubmission = async (event) => {
        event.preventDefault();
        try {
            const result = await addBeneficiaryToProgram({
                formData,
                programId,
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "Beneficiary added successfully!",
                type: "success",
            });
            onClose();
            refetch();
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error adding beneficiary!",
                type: "error",
            });
            setLoading(false);
        }
    };

    // Get available products for a specific dropdown index
    const getAvailableProductsForIndex = (index) => {
        // Get current product code for this row
        const currentProductCode =
            formData.productSubsidies[index]?.productCode;

        // Filter products to include current selection and unselected products
        return availableProducts.filter(
            (product) =>
                product.code === currentProductCode ||
                !selectedProductCodes.includes(product.code) ||
                product.code === ""
        );
    };

    return (
        <Box component="form">
            <Typography variant="h5">Add Beneficiary</Typography>

            <Box sx={{ py: 2 }}>
                <Divider />
            </Box>

            <FormControl
                sx={{ mb: "1rem", mt: "0.5rem" }}
                fullWidth
                variant="outlined"
                required
            >
                <TextField
                    required
                    type="number"
                    disabled={isBeneficiaryLoading}
                    id="uin"
                    name="uin"
                    size="small"
                    onChange={handleChange}
                    fullWidth
                    label="UIN"
                    variant="outlined"
                    helperText={"Enter UIN"}
                    value={formData.uin}
                />
            </FormControl>

            <FormControl
                sx={{ marginBottom: "1em" }}
                fullWidth
                variant="outlined"
            >
                <TextField
                    disabled={isBeneficiaryLoading}
                    id="vid"
                    name="vid"
                    size="small"
                    onChange={handleChange}
                    fullWidth
                    label="VID"
                    variant="outlined"
                    helperText={"Enter VID if available"}
                    value={formData.vid}
                />
            </FormControl>
            {availableProducts.length > 0 && (
                <Box>
                    {/* <Typography variant="subtitle1" sx={{ mb: 1 }}>
                        Product Subsidies
                    </Typography> */}

                    {formData.productSubsidies.map(
                        (productSubsidy, index, arr) => (
                            <Box
                                key={index}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 2,
                                    mb: 3,
                                }}
                            >
                                <FormControl
                                    variant="outlined"
                                    required
                                    sx={{ flex: 3 }}
                                    size="small"
                                >
                                    <Select
                                        disabled={isBeneficiaryLoading}
                                        id={`product-${index}`}
                                        value={productSubsidy.productCode}
                                        onChange={(e) =>
                                            handleProductChange(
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
                                        {getAvailableProductsForIndex(
                                            index
                                        ).map((product) => (
                                            <MenuItem
                                                key={product.code}
                                                value={product.code}
                                            >
                                                {product.name}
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
                                        type="number"
                                        disabled={isBeneficiaryLoading}
                                        label="Discount"
                                        value={productSubsidy.discount}
                                        onChange={(e) =>
                                            handleProductChange(
                                                index,
                                                "discount",
                                                e.target.value
                                            )
                                        }
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    %
                                                </InputAdornment>
                                            ),
                                            inputProps: { min: 0, max: 100 },
                                        }}
                                    />
                                </FormControl>

                                {index > 0 && (
                                    <IconButton
                                        disabled={isBeneficiaryLoading}
                                        onClick={() =>
                                            removeProductSubsidy(index)
                                        }
                                        color="error"
                                        size="small"
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                )}

                                {index === arr.length - 1 && (
                                    <Tooltip
                                        title={
                                            allProductsAdded
                                                ? "All available products have been added"
                                                : "Add another product"
                                        }
                                    >
                                        <span>
                                            <Button
                                                type="button"
                                                variant="outlined"
                                                color="primary"
                                                disabled={
                                                    isBeneficiaryLoading ||
                                                    allProductsAdded ||
                                                    unselectedProducts.length ===
                                                        0
                                                }
                                                onClick={addProductSubsidy}
                                                startIcon={<AddIcon />}
                                                // size="small"
                                            >
                                                Add
                                            </Button>
                                        </span>
                                    </Tooltip>
                                )}
                            </Box>
                        )
                    )}
                </Box>
            )}

            <Button
                sx={{ mt: 3 }}
                variant="contained"
                type="submit"
                disabled={isBeneficiaryLoading}
                onClick={handleFormSubmission}
            >
                Add Beneficiary
            </Button>
            {isBeneficiaryLoading && (
                <LinearProgress sx={{ width: "100%", height: "5px", mt: 1 }} />
            )}
        </Box>
    );
}
