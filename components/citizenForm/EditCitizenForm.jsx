import {
    Box,
    Divider,
    FormControl,
    FormHelperText,
    LinearProgress,
    Tab,
    Tabs,
    TextField,
    Typography,
} from "@mui/material";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import {
    useUpdateCitizenMutation,
    useUpdateCitizenUINMutation,
} from "../../lib/features/citizen/citizenSlice";
import Button from "../Button/Button";

const TabPanel = ({ children, value, index }) => {
    return value === index && children;
};

export default function EditCitizenForm({ citizen, onClose }) {
    const [activeTab, setActiveTab] = useState(0);

    const [formData, setFormData] = useState({
        name: citizen.name,
        vid: citizen.vid,
        uin: citizen.uin,
    });

    const [updateCitizen, { isLoading: isUpdatingCitizen }] =
        useUpdateCitizenMutation();
    const [updateCitizenUIN, { isLoading: isUpdatingUIN }] =
        useUpdateCitizenUINMutation();

    const handleChange = (evt) => {
        setFormData((prev) => ({
            ...prev,
            [evt.target.name]: evt.target.value,
        }));
    };

    const handleBasicInfoSubmit = async (e) => {
        e.preventDefault();
        try {
            const result = await updateCitizen({
                citizenId: citizen._id,
                data: {
                    // name: formData.name,
                    vid: formData.vid,
                    // uin: formData.uin,
                },
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "Citizen updated successfully",
                type: "success",
            });
            if (onClose) onClose();
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to update citizen",
                type: "error",
            });
        }
    };

    const handleUINSubmit = async (e) => {
        e.preventDefault();
        try {
            const result = await updateCitizenUIN({
                citizenId: citizen._id,
                data: {
                    UIN: formData.uin,
                },
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "UIN updated successfully",
                type: "success",
            });
            if (onClose) onClose();
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to update UIN",
                type: "error",
            });
        }
    };

    const isLoading = isUpdatingCitizen || isUpdatingUIN;

    return (
        <Box>
            <Typography variant="h5">Edit Citizen</Typography>
            <Box sx={{ pt: 2 }}>
                <Divider />
            </Box>

            {/* <Box pb={3}>
                <Tabs
                    value={activeTab}
                    onChange={(_, newValue) => setActiveTab(newValue)}
                >
                    <Tab label="Basic Info" />
                    <Tab label="UIN" />
                </Tabs>
            </Box> */}

            <Box component="form" onSubmit={handleBasicInfoSubmit}>
                {/* <FormControl sx={{ mt: 1, mb: 3 }} fullWidth>
                        <TextField
                            id="name"
                            name="name"
                            size="medium"
                            value={formData.name}
                            onChange={handleChange}
                            fullWidth
                            label="Name"
                            variant="outlined"
                            required
                        />
                        <FormHelperText>Enter name</FormHelperText>
                    </FormControl> */}

                <FormControl sx={{ mb: 3 }} fullWidth>
                    <TextField
                        id="vid"
                        name="vid"
                        type="text"
                        size="medium"
                        value={formData.vid}
                        onChange={handleChange}
                        fullWidth
                        label="VID"
                        variant="outlined"
                    />
                    <FormHelperText>Enter Andrew ID</FormHelperText>
                </FormControl>

                <Button disabled={isUpdatingCitizen} type={"submit"}>
                    Update Basic Info
                </Button>
            </Box>

            {/* <TabPanel value={activeTab} index={0}>
                <Box component="form" onSubmit={handleBasicInfoSubmit}>
                    <FormControl sx={{ mt: 1, mb: 3 }} fullWidth>
                        <TextField
                            id="name"
                            name="name"
                            size="medium"
                            value={formData.name}
                            onChange={handleChange}
                            fullWidth
                            label="Name"
                            variant="outlined"
                            required
                        />
                        <FormHelperText>Enter name</FormHelperText>
                    </FormControl>

                    <FormControl sx={{ mb: 3 }} fullWidth>
                        <TextField
                            id="vid"
                            name="vid"
                            type="text"
                            size="medium"
                            value={formData.vid}
                            onChange={handleChange}
                            fullWidth
                            label="VID"
                            variant="outlined"
                        />
                        <FormHelperText>Enter Andrew ID</FormHelperText>
                    </FormControl>

                    <Button disabled={isUpdatingCitizen} type={"submit"}>
                        Update Basic Info
                    </Button>
                </Box>
            </TabPanel> */}

            {/* <TabPanel value={activeTab} index={1}>
                <Box component="form" onSubmit={handleUINSubmit}>
                    <FormControl sx={{ mt: 1, mb: 2 }} fullWidth>
                        <TextField
                            disabled
                            id="vid-vid"
                            value={citizen.vid}
                            fullWidth
                            label="VID"
                            variant="outlined"
                        />
                    </FormControl>

                    <FormControl sx={{ mb: 3 }} fullWidth>
                        <TextField
                            id="uin"
                            name="uin"
                            type="text"
                            size="medium"
                            value={formData.uin}
                            onChange={handleChange}
                            fullWidth
                            label="UIN"
                            variant="outlined"
                            required
                        />
                        <FormHelperText>Enter UIN</FormHelperText>
                    </FormControl>

                    <Button disabled={isUpdatingUIN} type={"submit"}>
                        Update UIN
                    </Button>
                </Box>
            </TabPanel> */}

            {isLoading && (
                <LinearProgress
                    sx={{ width: "161.5px", height: "5px", mt: 1 }}
                />
            )}
        </Box>
    );
}
