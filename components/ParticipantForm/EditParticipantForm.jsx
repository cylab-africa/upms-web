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
    useUpdateParticipantMutation,
    useUpdateParticipantVIDMutation,
} from "../../lib/features/participant/participantSlice";
import Button from "../Button/Button";

const TabPanel = ({ children, value, index }) => {
    return value === index && children;
};

export default function EditParticipantForm({ participant, onClose }) {
    const [activeTab, setActiveTab] = useState(0);

    const [formData, setFormData] = useState({
        name: participant.name,
        andrewID: participant.andrewID,
        VID: participant.VID_end
        // VID: participant.VID,
    });

    const [updateParticipant, { isLoading: isUpdatingParticipant }] =
        useUpdateParticipantMutation();
    const [updateParticipantVID, { isLoading: isUpdatingVID }] =
        useUpdateParticipantVIDMutation();

    const handleChange = (evt) => {
        setFormData((prev) => ({
            ...prev,
            [evt.target.name]: evt.target.value,
        }));
    };

    const handleBasicInfoSubmit = async (e) => {
        e.preventDefault();
        try {
            const result = await updateParticipant({
                participantId: participant._id,
                data: {
                    name: formData.name,
                    andrewID: formData.andrewID,
                    VID: formData.VID,
                },
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "Participant updated successfully",
                type: "success",
            });
            if (onClose) onClose();
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to update participant",
                type: "error",
            });
        }
    };

    const handleVIDSubmit = async (e) => {
        e.preventDefault();
        try {
            const result = await updateParticipantVID({
                participantId: participant._id,
                data: {
                    VID: formData.VID,
                },
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "VID updated successfully",
                type: "success",
            });
            if (onClose) onClose();
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to update VID",
                type: "error",
            });
        }
    };

    const isLoading = isUpdatingParticipant || isUpdatingVID;

    return (
        <Box>
            <Typography variant="h5">Edit Participant</Typography>
            <Box sx={{ pt: 2 }}>
                <Divider />
            </Box>

            <Box pb={3}>
                <Tabs
                    value={activeTab}
                    onChange={(_, newValue) => setActiveTab(newValue)}
                >
                    <Tab label="Basic Info" />
                    <Tab label="VID" />
                </Tabs>
            </Box>

            <TabPanel value={activeTab} index={0}>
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
                            id="andrewID"
                            name="andrewID"
                            type="text"
                            size="medium"
                            value={formData.andrewID}
                            onChange={handleChange}
                            fullWidth
                            label="Andrew ID"
                            variant="outlined"
                            required
                        />
                        <FormHelperText>Enter Andrew ID</FormHelperText>
                    </FormControl>

                    <Button disabled={isUpdatingParticipant} type={"submit"}>
                        Update Basic Info
                    </Button>
                </Box>
            </TabPanel>

            <TabPanel value={activeTab} index={1}>
                <Box component="form" onSubmit={handleVIDSubmit}>
                    <FormControl sx={{ mt: 1, mb: 2 }} fullWidth>
                        <TextField
                            disabled
                            id="andrewID-vid"
                            value={participant.andrewID}
                            fullWidth
                            label="Andrew ID"
                            variant="outlined"
                        />
                    </FormControl>

                    <FormControl sx={{ mb: 3 }} fullWidth>
                        <TextField
                            id="VID"
                            name="VID"
                            type="text"
                            size="medium"
                            value={formData.VID}
                            onChange={handleChange}
                            fullWidth
                            label="VID"
                            variant="outlined"
                            required
                        />
                        <FormHelperText>Enter VID</FormHelperText>
                    </FormControl>

                    <Button disabled={isUpdatingVID} type={"submit"}>
                        Update VID
                    </Button>
                </Box>
            </TabPanel>

            {isLoading && (
                <LinearProgress
                    sx={{ width: "161.5px", height: "5px", mt: 1 }}
                />
            )}
        </Box>
    );
}
