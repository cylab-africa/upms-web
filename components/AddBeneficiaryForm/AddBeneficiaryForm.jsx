import {
    Box,
    Button,
    Divider,
    FormControl,
    LinearProgress,
    TextField,
    Typography,
    MenuItem,
    Paper,
    Grid,
    InputAdornment,
    Chip,
} from "@mui/material";
import { useState } from "react";
import { useAppContext } from "../../context/AppContext";
import NotificationManager from "../../lib/NotificationManager";
import {
    useAddBeneficiaryToProgramMutation,
    useGetProgramBeneficiariesQuery,
} from "../../lib/features/program/programApi";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import SchoolIcon from "@mui/icons-material/School";
import ImageIcon from "@mui/icons-material/Image";
import BadgeIcon from "@mui/icons-material/Badge";

export default function AddBeneficiaryForm({ programId, program, onClose }) {
    const { setLoading } = useAppContext();

    // Initialize with empty product subsidies if no products are available
    const [formData, setFormData] = useState({
        uin: "",
        vid: "",
        fullName: "",
        gender: "",
        school: "", // New school field
        imageUrl: "",
        email: "",
        phoneNumber: "",
        productSubsidies:
            program?.products?.length > 0
                ? [
                      {
                          productCode: program?.products?.[0]?.code || "",
                          discount: 0,
                      },
                  ]
                : [], // Empty array if no products available
    });

    // Get all available products
    const availableProducts = program?.products || [];

    // Get the already selected product codes
    const selectedProductCodes = formData.productSubsidies.map((p) => p.productCode);

    // Check if all products have been added
    const allProductsAdded = selectedProductCodes.length >= availableProducts.length;

    // Get list of unselected products
    const unselectedProducts = availableProducts.filter((product) => !selectedProductCodes.includes(product.code));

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
        if (!allProductsAdded && unselectedProducts.length > 0) {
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

    const [addBeneficiaryToProgram, { isLoading: isBeneficiaryLoading }] = useAddBeneficiaryToProgramMutation();

    const { refetch } = useGetProgramBeneficiariesQuery(programId);

    const handleFormSubmission = async (event) => {
        event.preventDefault();
        try {
            const subsidies = formData.productSubsidies
                .filter((subsidy) => subsidy.productCode !== "")
                .map((subsidy) => {
                    const productDetails = program?.products?.find((p) => p.code === subsidy.productCode);

                    return {
                        item: {
                            code: subsidy.productCode,
                            name: productDetails?.name || subsidy.productCode,
                        },
                        percentage: Number(subsidy.discount),
                    };
                });

            // Prepare the exact payload structure expected by the API
            const payload = {
                programId: programId,
                uin: formData.uin,
                vid: formData.vid || "",
                fullName: formData.fullName,
                gender: formData.gender,
                school: formData.school, // Include school in payload
                imageUrl: formData.imageUrl,
                email: formData.email,
                phoneNumber: formData.phoneNumber,
                subsidies: [],
            };

            const result = await addBeneficiaryToProgram(payload).unwrap();

            NotificationManager.notify({
                message: result.message || "Beneficiary added successfully!",
                type: "success",
            });
            onClose && onClose();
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
        <Box component="form" sx={{ position: "relative" }}>
            {/* Header Section */}
            <Box sx={{ mb: 4 }}>
                <Typography
                    variant="h5" color={"primary"}
                    sx={{
                        fontWeight: 600,
                        mb: 1,
                    }}
                >
                    Add New Participant
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Please fill in the required information below
                </Typography>
                <Divider sx={{ mt: 2 }} />
            </Box>

            {/* Form Fields */}
            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    borderRadius: 1,
                    backgroundColor: "#fafafa",
                    border: "1px solid #e0e0e0",
                }}
            >
                <Grid container spacing={3}>
                    {/* Row 1: UIN and VID */}
                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth variant="outlined" required>
                            <TextField
                                required
                                type="text"
                                id="uin"
                                name="uin"
                                size="small"
                                onChange={handleChange}
                                fullWidth
                                label="UIN"
                                variant="outlined"
                                helperText="Enter 10-digit UIN"
                                value={formData.uin}
                                inputProps={{ maxLength: 10, minLength: 10 }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <BadgeIcon color="primary" fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth variant="outlined">
                            <TextField
                                required
                                id="vid"
                                name="vid"
                                size="small"
                                onChange={handleChange}
                                fullWidth
                                label="VID"
                                variant="outlined"
                                helperText="Enter VID"
                                value={formData.vid}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <BadgeIcon color="primary" fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </FormControl>
                    </Grid>

                    {/* Row 2: Full Name and Gender */}
                    <Grid item xs={12} md={8}>
                        <FormControl fullWidth variant="outlined">
                            <TextField
                                required
                                id="fullName"
                                name="fullName"
                                size="small"
                                onChange={handleChange}
                                fullWidth
                                label="Full Name"
                                variant="outlined"
                                helperText="Enter participant's full name"
                                value={formData.fullName}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <PersonIcon color="primary" fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth variant="outlined">
                            <TextField
                                required
                                id="gender"
                                name="gender"
                                size="small"
                                select
                                onChange={handleChange}
                                fullWidth
                                label="Gender"
                                variant="outlined"
                                helperText="Select gender"
                                value={formData.gender}
                            >
                                <MenuItem value="Male">Male</MenuItem>
                                <MenuItem value="Female">Female</MenuItem>
                                <MenuItem value="Other">Other</MenuItem>
                            </TextField>
                        </FormControl>
                    </Grid>

                    {/* Row 3: School */}
                    <Grid item xs={12}>
                        <FormControl fullWidth variant="outlined">
                            <TextField
                                required
                                id="school"
                                name="school"
                                size="small"
                                onChange={handleChange}
                                fullWidth
                                label="School"
                                variant="outlined"
                                helperText="Enter school name"
                                value={formData.school}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SchoolIcon color="primary" fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </FormControl>
                    </Grid>

                    {/* Row 4: Email and Phone */}
                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth variant="outlined">
                            <TextField
                                required
                                id="email"
                                name="email"
                                type="email"
                                size="small"
                                onChange={handleChange}
                                fullWidth
                                label="Email Address"
                                variant="outlined"
                                helperText="Enter email address"
                                value={formData.email}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <EmailIcon color="primary" fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth variant="outlined">
                            <TextField
                                required
                                id="phoneNumber"
                                name="phoneNumber"
                                size="small"
                                onChange={handleChange}
                                fullWidth
                                label="Phone Number"
                                variant="outlined"
                                helperText="Enter phone number"
                                value={formData.phoneNumber}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <PhoneIcon color="primary" fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </FormControl>
                    </Grid>

                    {/* Row 5: Image URL */}
                    <Grid item xs={12}>
                        <FormControl fullWidth variant="outlined">
                            <TextField
                                id="imageUrl"
                                name="imageUrl"
                                size="small"
                                onChange={handleChange}
                                fullWidth
                                label="Profile Image URL"
                                variant="outlined"
                                helperText="Enter image URL (optional)"
                                value={formData.imageUrl}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <ImageIcon color="primary" fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </FormControl>
                    </Grid>
                </Grid>
            </Paper>

            {/* Submit Button */}
            <Box sx={{ mt: 4, display: "flex", justifyContent: "space-between" }}>
                {onClose && (
                    <Button
                        variant="outlined"
                        onClick={onClose}
                        disabled={isBeneficiaryLoading}
                        sx={{
                            px: 4,
                            py: 1,
                            textTransform: "none",
                            fontWeight: 500,
                        }}
                    >
                        Cancel
                    </Button>
                )}
                <Button
                    variant="contained"
                    type="submit"
                    disabled={isBeneficiaryLoading}
                    onClick={handleFormSubmission}
                    sx={{
                        px: 4,
                        py: 1,
                        textTransform: "none",
                        fontWeight: 500,
                    }}
                >
                    {isBeneficiaryLoading ? "Adding Participant..." : "Add Participant"}
                </Button>
            </Box>

            {/* Loading Progress */}
            {isBeneficiaryLoading && (
                <Box sx={{ mt: 2 }}>
                    <LinearProgress />
                </Box>
            )}
        </Box>
    );
}
