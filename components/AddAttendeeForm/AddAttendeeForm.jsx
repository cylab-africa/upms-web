// import {
//   Divider,
//   FormControl,
//   LinearProgress,
//   TextField,
//   Typography,
// } from "@mui/material";
// import Box from "@mui/material/Box";
// import { useRouter } from "next/router";
// import { useState } from "react";
// import { defaultConfig } from "../../config/default";
// import AuthenticationManager from "../../lib/AuthenticationManager";
// import NotificationManager from "../../lib/NotificationManager";
// import Button from "../Button/Button";

// export default function AddAttendeeForm({ event_id }) {
//   const router = useRouter();
//   const [isLoading, setIsLoading] = useState(false);
//   const [formData, setFormData] = useState({
//     andrewID: "",
//   });
//   const handleChange = (evt) => {
//     setFormData({
//       ...formData,
//       [evt.target.name]: evt.target.value,
//     });
//   };

//   const handleFormSubmission = () => {
//     setIsLoading(true);
//     fetch(defaultConfig.mainApi + "/programs/" + event_id, {
//       method: "POST",
//       mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
//       headers: {
//         Accept: "application/json",
//         "Content-Type": "application/json",
//         "auth-token": AuthenticationManager.getUserToken(),
//       },
//       body: JSON.stringify({
//         ...formData,
//         role: "admin",
//       }),
//     })
//       .then((res) => res.json())
//       .then((res) => {
//         if (res.status === 200) {
//           NotificationManager.notify({
//             message: res.message,
//             type: "success",
//           });
//           router.reload();
//         } else if (!res.success) {
//           setIsLoading(false);
//           NotificationManager.notify({ message: res.message, type: "error" });
//         } else {
//           setIsLoading(false);
//           NotificationManager.notify({
//             message: "Unknown error occurred",
//             type: "error",
//           });
//         }
//       })
//       .catch((err) => {
//         console.log(err);
//         setIsLoading(false);
//         NotificationManager.notify({
//           message: "Internal Server Error",
//           type: "error",
//         });
//       });
//   };
//   return (
//     <Box component="form" onSubmit={handleFormSubmission}>
//       <Typography variant="h5">Add Attendee</Typography>

//       <Box sx={{ py: 2 }}>
//         <Divider />
//       </Box>
//       <FormControl
//         sx={{ marginTop: "1.5em", marginBottom: "1.5em" }}
//         fullWidth
//         variant="outlined"
//       >
//         <TextField
//           required
//           disabled={isLoading}
//           id="andrewID"
//           name="andrewID"
//           size="small"
//           onChange={handleChange}
//           fullWidth
//           label="Andrew ID"
//           variant="outlined"
//           helperText={"Enter Andrew ID"}
//         />
//       </FormControl>
//       <Button disabled={isLoading} onClick={handleFormSubmission}>
//         Add Attendee
//       </Button>
//       {isLoading && <LinearProgress sx={{ width: "145px", height: "5px" }} />}
//     </Box>
//   );
// }

import {
	Divider,
	FormControl,
	LinearProgress,
	TextField,
	Typography
} from "@mui/material";
import Box from "@mui/material/Box";
import { useRouter } from "next/router";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import { useAddAttendeeToProgramMutation } from "../../lib/features/program/programSlice";
import Button from "../Button/Button";

export default function AddAttendeeForm({ programId }) {
    const router = useRouter();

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

    const handleFormSubmission = async (event) => {
        event.preventDefault();
        try {
            const result = await addAttendeeToProgram({
                formData: formData,
                programId: programId,
            }).unwrap();

            if (result.success) {
                NotificationManager.notify({
                    message: result.message || "User added successfully!",
                    type: "success",
                });
            }
            router.reload();
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error adding user!",
                type: "error",
            });
        }
    };

    return (
        <Box component="form" onSubmit={handleFormSubmission}>
            <Typography variant="h5">Add Attendee</Typography>

            <Box sx={{ py: 2 }}>
                <Divider />
            </Box>
            <FormControl
                sx={{ marginTop: "1.5em", marginBottom: "1.5em" }}
                fullWidth
                variant="outlined"
            >
                <TextField
                    required
                    disabled={isAttendeeAdded}
                    id="andrewID"
                    name="andrewID"
                    size="small"
                    onChange={handleChange}
                    fullWidth
                    label="Andrew ID"
                    variant="outlined"
                    helperText={"Enter Andrew ID"}
                />
            </FormControl>
            <Button disabled={isAttendeeAdded} onClick={handleFormSubmission}>
                Add Attendee
            </Button>
            {isAttendeeAdded && (
                <LinearProgress sx={{ width: "145px", height: "5px" }} />
            )}
        </Box>
    );
}
