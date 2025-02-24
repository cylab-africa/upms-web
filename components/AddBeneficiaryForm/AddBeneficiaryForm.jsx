import {
    Divider,
    FormControl,
    LinearProgress,
    TextField,
    Typography,
} from "@mui/material";
import Box from "@mui/material/Box";
import { useRouter } from "next/router";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import {
    useAddAttendeeToProgramMutation,
    useGetProgramAttendeesQuery,
} from "../../lib/features/program/programSlice";
import Button from "../Button/Button";
import { useAppContext } from "../../context/AppContext";

export default function AddAttendeeForm({ programId, onClose }) {
    const { setLoading } = useAppContext();

    const [formData, setFormData] = useState({
        andrewID: "",
    });
    const handleChange = (evt) => {
        setFormData({
            ...formData,
            [evt.target.name]: evt.target.value,
        });
    };

    const [addAttendeeToProgram, { isLoading: isAttendeeAdded }] =
        useAddAttendeeToProgramMutation();

    const { refetch } = useGetProgramAttendeesQuery(programId);

    const handleFormSubmission = async (event) => {
        event.preventDefault();
        try {
            const result = await addAttendeeToProgram({
                formData: formData,
                programId: programId,
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "User added successfully!",
                type: "success",
            });
            onClose();
            refetch();
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error adding user!",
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
                sx={{ marginTop: "1.5em", marginBottom: "1.5em" }}
                fullWidth
                variant="outlined"
                required
            >
                <TextField
                    required
                    disabled={isAttendeeAdded}
                    id="vid"
                    name="vid"
                    size="small"
                    onChange={handleChange}
                    fullWidth
                    label="VID"
                    variant="outlined"
                    helperText={"Enter VID"}
                />
            </FormControl>
            <Button
                type="submit"
                disabled={isAttendeeAdded}
                onClick={handleFormSubmission}
            >
                Add Beneficiary
            </Button>
            {isAttendeeAdded && (
                <LinearProgress sx={{ width: "145px", height: "5px" }} />
            )}
        </Box>
    );
}
