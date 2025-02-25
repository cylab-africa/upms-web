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
} from "@mui/material";
import { useState } from "react";
import { useAppContext } from "../../context/AppContext";
import NotificationManager from "../../lib/NotificationManager";
import {
    useAddBeneficiaryToProgramMutation,
    useGetProgramBeneficiariesQuery,
} from "../../lib/features/program/programSlice";
import Button from "../Button/Button";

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
        setFormData({
            ...formData,
            productSubsidies: [
                ...formData.productSubsidies,
                {
                    productCode: "",
                    discount: 0,
                },
            ],
        });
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

    return (
        <Box component="form">
            <Typography variant="h5">Add Beneficiary</Typography>

            <Box sx={{ py: 2 }}>
                <Divider />
            </Box>

            <FormControl
                sx={{ marginBottom: "1.5em" }}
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

            <Typography variant="subtitle1" sx={{ mb: 1 }}>
                Product Subsidies
            </Typography>

            {formData.productSubsidies.map((productSubsidy, index, arr) => (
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
                            // fullWidth
                            displayEmpty
                        >
                            <MenuItem disabled value="">
                                Select a product
                            </MenuItem>
                            {program?.products?.map((product) => (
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
                            sx={{ p: 0 }}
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

                    {index > 0 ? (
                        <IconButton
                            disabled={isBeneficiaryLoading}
                            onClick={() => removeProductSubsidy(index)}
                            color="error"
                            size="small"
                        >
                            <DeleteIcon />
                        </IconButton>
                    ) : (
                        <IconButton />
                    )}

                    {arr.length > 0 && (
                        <Button
                            type="button"
                            variant="outlined"
                            color="primary"
                            disabled={isBeneficiaryLoading}
                            onClick={addProductSubsidy}
                            startIcon={<AddIcon />}
                            size="small"
                        >
                            Add
                        </Button>
                    )}
                </Box>
            ))}

            <Button
                type="submit"
                disabled={isBeneficiaryLoading}
                onClick={handleFormSubmission}
                // fullWidth
            >
                Add Beneficiary
            </Button>
            {isBeneficiaryLoading && (
                <LinearProgress sx={{ width: "100%", height: "5px", mt: 1 }} />
            )}
        </Box>
    );
}
