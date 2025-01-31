import { useState } from "react";
import { useRouter } from "next/router";
import { useDispatch } from "react-redux";
import {
    Paper,
    Box,
    Typography,
    CircularProgress,
    TextField,
    Container,
    Grid,
    Tooltip,
    DialogActions,
    Dialog,
    DialogTitle,
    DialogContent,
} from "@mui/material";
import Button from "../components/Button/Button";
import Head from "next/head";
import NotificationManager from "../lib/NotificationManager";
import styles from "../styles/Home.module.scss";
import Link from "next/link";
import Image from "next/image";
import { setCredentials } from "../lib/features/auth/authSlice";
import {
    useLoginMutation,
    useRequestPasswordResetMutation,
} from "../lib/features/auth/authApiSlice";
import { useAppContext } from "../context/AppContext";

const style = {
    main: {
        minHeight: "100vh",
        padding: "4rem 0",
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        zIndex: "2",
        backgroundImage: "url('/img/upanzi-background.png')",
        backgroundSize: "cover",
    },
    BackImage: {
        width: "100%",
        height: "100%",
        objectFit: "cover",
        position: "fixed",
        zIndex: 0,
        opacity: 0.8,
    },
    FadeBlock: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "3em",
        zIndex: 5,
        backgroundColor: "#000000c7",
        color: "#fff",
    },
};

export default function Home() {
    const router = useRouter();
    const { setLoading } = useAppContext();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [errors, setErrors] = useState({
        email: "",
        password: "",
    });
    const [resetEmail, setResetEmail] = useState("");
    const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

    const [requestPasswordReset, { isLoading: isResetLoading }] =
        useRequestPasswordResetMutation();

    const [login, { isLoading: isLoginLoading }] = useLoginMutation();
    const dispatch = useDispatch();

    const validateForm = () => {
        let isValid = true;
        const newErrors = {
            email: "",
            password: "",
        };

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email) {
            newErrors.email = "Email is required";
            isValid = false;
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = "Please enter a valid email address";
            isValid = false;
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = "Password is required";
            isValid = false;
        } else if (formData.password.length < 3) {
            // @TODO: Change to 8
            newErrors.password = "Password must be at least 8 characters";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };
    const handleForgotPasswordClick = () => {
        setIsResetDialogOpen(true);
    };

    const handleResetDialogClose = () => {
        setIsResetDialogOpen(false);
        setResetEmail("");
        setErrors((prev) => ({ ...prev, resetEmail: "" }));
    };

    const validateResetEmail = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!resetEmail) {
            setErrors((prev) => ({ ...prev, resetEmail: "Email is required" }));
            return false;
        }
        if (!emailRegex.test(resetEmail)) {
            setErrors((prev) => ({
                ...prev,
                resetEmail: "Please enter a valid email address",
            }));
            return false;
        }
        return true;
    };

    const handleResetSubmit = async () => {
        if (!validateResetEmail()) return;

        try {
            await requestPasswordReset({ email: resetEmail }).unwrap();
            NotificationManager.notify({
                message:
                    "Password reset instructions have been sent to your email",
                type: "success",
            });
            handleResetDialogClose();
        } catch (err) {
            const errorMessage =
                err?.data?.message || "Failed to send reset instructions";
            setErrors((prev) => ({ ...prev, resetEmail: errorMessage }));
            NotificationManager.notify({
                message: errorMessage,
                type: "error",
            });
        }
    };

    const handleFormSubmit = async (e) => {
        e?.preventDefault();

        if (!validateForm()) {
            NotificationManager.notify({
                message: "Please fix the form errors",
                type: "error",
            });
            return;
        }

        setLoading(isLoginLoading);

        try {
            const userData = await login({
                email: formData.email,
                password: formData.password,
            }).unwrap();

            dispatch(setCredentials(userData));

            switch (userData.data.role) {
                case "admin":
                    router.push("/admin");
                    break;
                case "coordinator":
                    router.push("/coordinator");
                    break;
                case "viewer":
                    router.push("/viewer");
                    break;
                case "event_admin":
                    router.push("/program_admin");
                    break;
                default:
                    setLoading(false);
                    NotificationManager.notify({
                        message: "User role is unknown",
                        type: "error",
                    });
            }
        } catch (err) {

            const errorMessage =
                err?.data?.message || "Login failed. Please try again.";
            setErrors((prev) => ({
                ...prev,
                email: errorMessage,
                password: errorMessage,
            }));

            NotificationManager.notify({
                message: errorMessage,
                type: "error",
            });
            setLoading(isLoginLoading);
        }
    };

    const handleChange = (evt) => {
        const { name, value } = evt.target;
        setFormData((prevFormData) => ({
            ...prevFormData,
            [name]: value,
        }));

        // Clear error when user starts typing
        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));
    };

    return (
        <div className={styles.container}>
            <Head>
                <title>UPMS | Home</title>
                <meta
                    name="description"
                    content="Upanzi Program Management System"
                />
                <link rel="icon" href="/favicon.ico" />
            </Head>
            <main style={style.main}>
                <Container
                    maxWidth={"lg"}
                    sx={{
                        margin: "auto",
                        padding: {
                            xs: "0 1rem",
                            sm: "0 2rem",
                            md: "0 3rem",
                            lg: "0 4rem",
                        },
                    }}
                >
                    <Paper elevation={1} sx={{ borderRadius: 2 }}>
                        <Grid
                            container
                            sx={{
                                height: "80vh",
                                display: "flex",
                                alignItems: "center",
                            }}
                        >
                            {/* Logo Grid */}
                            <Grid
                                item
                                xs={12}
                                md={6}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    padding: 2,
                                }}
                            >
                                <Tooltip title="Read more about Upanzi Network">
                                    <Link
                                        href="https://www.africa.engineering.cmu.edu/research/upanzi/index.html"
                                        target="_blank"
                                    >
                                        <Image
                                            src="/img/Upanzi Network transparent logo.png"
                                            alt="Upanzi Network transparent logo"
                                            width={300}
                                            height={100}
                                            style={{ width: "100%" }}
                                            objectFit="contained"
                                        />
                                    </Link>
                                </Tooltip>
                            </Grid>
                            {/* Form Grid */}
                            <Grid
                                item
                                xs={12}
                                md={6}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    p: { xs: 2, lg: 6 },
                                }}
                            >
                                <Paper
                                    elevation={1}
                                    sx={{
                                        py: 3,
                                        px: { xs: 3, lg: 6 },
                                    }}
                                >
                                    <Typography variant="h5" gutterBottom>
                                        Login to your account
                                    </Typography>
                                    <Box
                                        component="form"
                                        onSubmit={handleFormSubmit}
                                    >
                                        <TextField
                                            onChange={handleChange}
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="Email"
                                            fullWidth
                                            label="Email"
                                            required
                                            variant="standard"
                                            sx={{
                                                marginBottom: 2,
                                                marginTop: 2,
                                            }}
                                            error={Boolean(errors.email)}
                                            helperText={errors.email}
                                            value={formData.email}
                                        />
                                        <TextField
                                            onChange={handleChange}
                                            id="password"
                                            name="password"
                                            placeholder="Your password"
                                            fullWidth
                                            label="Password"
                                            required
                                            type="password"
                                            sx={{ marginBottom: 2 }}
                                            variant="standard"
                                            error={Boolean(errors.password)}
                                            helperText={errors.password}
                                            value={formData.password}
                                        />
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                py: 2,
                                            }}
                                        >
                                            {!isLoginLoading && (
                                                <Button
                                                    onClick={handleFormSubmit}
                                                    type="submit"
                                                    fullWidth={true}
                                                >
                                                    Login
                                                </Button>
                                            )}
                                            {isLoginLoading && (
                                                <CircularProgress
                                                    sx={{
                                                        color: "primary.main",
                                                    }}
                                                />
                                            )}
                                        </Box>
                                        <Typography
                                            component="button"
                                            onClick={handleForgotPasswordClick}
                                            sx={{
                                                color: "primary.main",
                                                textDecoration: "none",
                                                border: "none",
                                                background: "none",
                                                cursor: "pointer",
                                                "&:hover": {
                                                    textDecoration: "underline",
                                                },
                                            }}
                                        >
                                            Forgot Password?
                                        </Typography>
                                    </Box>
                                </Paper>
                            </Grid>
                        </Grid>
                    </Paper>
                </Container>
            </main>
            {/* Forgot Password Dialog */}
            <Dialog
                open={isResetDialogOpen}
                onClose={handleResetDialogClose}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Reset Password</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        Enter your email address and we will send you
                        instructions to reset your password.
                    </Typography>
                    <TextField
                        autoFocus
                        margin="dense"
                        id="resetEmail"
                        label="Email Address"
                        type="email"
                        fullWidth
                        variant="standard"
                        value={resetEmail}
                        onChange={(e) => {
                            setResetEmail(e.target.value);
                            setErrors((prev) => ({ ...prev, resetEmail: "" }));
                        }}
                        error={Boolean(errors.resetEmail)}
                        helperText={errors.resetEmail}
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        variant="text"
                        onClick={handleResetDialogClose}
                        sx={{ color: "text.secondary" }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleResetSubmit}
                        disabled={isResetLoading}
                    >
                        {isResetLoading ? (
                            <CircularProgress size={24} />
                        ) : (
                            "Send"
                        )}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
}
