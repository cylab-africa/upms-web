import { Email, Lock, Visibility, VisibilityOff } from "@mui/icons-material";
import {
    Box,
    CircularProgress,
    Container,
    Fade,
    Grid,
    IconButton,
    InputAdornment,
    Paper,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { useDispatch } from "react-redux";
import ForgotPasswordModal from "../components/auth/ForgotPasswordModal";
import RequestDemoModal from "../components/auth/RequestDemoModal";
import Button from "../components/ui/Button";
import { useAppContext } from "../context/AppContext";
import { useLoginMutation } from "../lib/features/auth/authApi";
import { setCredentials } from "../lib/features/auth/authSlice";
import NotificationManager from "../lib/NotificationManager";
import styles from "../styles/Home.module.scss";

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
    const [showPassword, setShowPassword] = useState(false);
    const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
    const [requestDemoOpen, setRequestDemoOpen] = useState(false);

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
            // @TODO: Fix password length validation - should be 8 characters minimum, currently checking for 3
            newErrors.password = "Password must be at least 8 characters";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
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
            const errorMessage = err?.data?.message || "Login failed. Please try again.";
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

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <div className={styles.container}>
            <Head>
                <title>UPMS | Login</title>
                <meta name="description" content="Upanzi Program Management System - Secure Login" />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            {/* Background with overlay */}
            <Box
                sx={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    backgroundImage: "url('/img/upanzi-background.png')",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                    // zIndex: -1,
                }}
            />
            <Box
                sx={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    background: "linear-gradient(135deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.25) 100%)",
                    // zIndex: -1,
                }}
            />

            <main
                style={{
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "2rem 0",
                }}
            >
                <Container maxWidth="lg">
                    <Fade in={true} timeout={800}>
                        <Paper
                            elevation={24}
                            sx={{
                                borderRadius: 4,
                                overflow: "hidden",
                                background: "rgba(255, 255, 255, 0.98)",
                                backdropFilter: "blur(10px)",
                                boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                            }}
                        >
                            <Grid container sx={{ minHeight: "70vh" }}>
                                {/* Left Panel - Logo & Branding */}
                                <Grid
                                    item
                                    xs={12}
                                    md={6}
                                    sx={{
                                        // background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                        background: "linear-gradient(135deg, #33a76b 0%, #006631 100%)",

                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        padding: 4,
                                        color: "white",
                                        position: "relative",
                                        overflow: "hidden",
                                    }}
                                >
                                    {/* Decorative elements */}
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: -50,
                                            right: -50,
                                            width: 200,
                                            height: 200,
                                            borderRadius: "50%",
                                            background: "rgba(255,255,255,0.1)",
                                        }}
                                    />
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            bottom: -30,
                                            left: -30,
                                            width: 150,
                                            height: 150,
                                            borderRadius: "50%",
                                            background: "rgba(255,255,255,0.05)",
                                        }}
                                    />

                                    <Box sx={{ zIndex: 1, textAlign: "center" }}>
                                        <Tooltip title="Read more about Upanzi Network">
                                            <Link
                                                href="https://www.africa.engineering.cmu.edu/research/upanzi/index.html"
                                                target="_blank"
                                                style={{
                                                    display: "block",
                                                    marginBottom: "3rem",
                                                    transition: "transform 0.3s ease",
                                                }}
                                            >
                                                <Image
                                                    src="/img/Upanzi Network transparent logo.png"
                                                    alt="Upanzi Network Logo"
                                                    width={300}
                                                    height={100}
                                                    style={{
                                                        maxWidth: "100%",
                                                        height: "auto",
                                                        filter: "brightness(0) invert(1)",
                                                    }}
                                                />
                                            </Link>
                                        </Tooltip>
                                    </Box>
                                </Grid>

                                {/* Right Panel - Login Form */}
                                <Grid
                                    item
                                    xs={12}
                                    md={6}
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        p: { xs: 3, md: 5 },
                                    }}
                                >
                                    <Box sx={{ width: "100%", maxWidth: 400 }}>
                                        <Typography
                                            variant="h5"
                                            component="h2"
                                            sx={{
                                                fontWeight: 600,
                                                marginBottom: 1,
                                                color: "text.primary",
                                            }}
                                        >
                                            Sign In
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            sx={{
                                                color: "text.secondary",
                                                marginBottom: 4,
                                            }}
                                        >
                                            Enter your credentials to access your account
                                        </Typography>

                                        <Box component="form" onSubmit={handleFormSubmit}>
                                            <TextField
                                                onChange={handleChange}
                                                id="email"
                                                name="email"
                                                type="email"
                                                placeholder="Enter your email"
                                                fullWidth
                                                label="Email Address"
                                                required
                                                variant="outlined"
                                                error={Boolean(errors.email)}
                                                helperText={errors.email}
                                                value={formData.email}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <Email sx={{ color: "text.secondary" }} />
                                                        </InputAdornment>
                                                    ),
                                                }}
                                                sx={{
                                                    marginBottom: 3,
                                                    "& .MuiOutlinedInput-root": {
                                                        borderRadius: 2,
                                                        transition: "all 0.3s ease",
                                                        "&:hover": {
                                                            transform: "translateY(-1px)",
                                                            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                                                        },
                                                        "&.Mui-focused": {
                                                            transform: "translateY(-1px)",
                                                            boxShadow: "0 4px 12px rgba(102, 126, 234, 0.2)",
                                                        },
                                                    },
                                                }}
                                            />

                                            <TextField
                                                onChange={handleChange}
                                                id="password"
                                                name="password"
                                                placeholder="Enter your password"
                                                fullWidth
                                                label="Password"
                                                required
                                                type={showPassword ? "text" : "password"}
                                                variant="outlined"
                                                error={Boolean(errors.password)}
                                                helperText={errors.password}
                                                value={formData.password}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <Lock sx={{ color: "text.secondary" }} />
                                                        </InputAdornment>
                                                    ),
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton
                                                                aria-label="toggle password visibility"
                                                                onClick={togglePasswordVisibility}
                                                                edge="end"
                                                            >
                                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                                            </IconButton>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                                sx={{
                                                    marginBottom: 2,
                                                    "& .MuiOutlinedInput-root": {
                                                        borderRadius: 2,
                                                        transition: "all 0.3s ease",
                                                        "&:hover": {
                                                            transform: "translateY(-1px)",
                                                            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                                                        },
                                                        "&.Mui-focused": {
                                                            transform: "translateY(-1px)",
                                                            boxShadow: "0 4px 12px rgba(102, 126, 234, 0.2)",
                                                        },
                                                    },
                                                }}
                                            />

                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    justifyContent: "flex-end",
                                                    marginBottom: 3,
                                                }}
                                            >
                                                <Typography
                                                    component="button"
                                                    type="button"
                                                    onClick={() => setForgotPasswordOpen(true)}
                                                    sx={{
                                                        color: "primary.main",
                                                        textDecoration: "none",
                                                        border: "none",
                                                        background: "none",
                                                        cursor: "pointer",
                                                        fontSize: "0.875rem",
                                                        fontWeight: 500,
                                                        transition: "all 0.3s ease",
                                                        "&:hover": {
                                                            textDecoration: "underline",
                                                            color: "primary.dark",
                                                        },
                                                    }}
                                                >
                                                    Forgot Password?
                                                </Typography>
                                            </Box>

                                            <Box sx={{ marginBottom: 2 }}>
                                                {!isLoginLoading ? (
                                                    <Button
                                                        onClick={handleFormSubmit}
                                                        type="submit"
                                                        fullWidth={true}
                                                        sx={{
                                                            py: 1.5,
                                                            borderRadius: 2,
                                                            fontSize: "1rem",
                                                            fontWeight: 600,
                                                            textTransform: "none",
                                                            background:
                                                                "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                                            transition: "all 0.3s ease",
                                                            "&:hover": {
                                                                transform: "translateY(-2px)",
                                                                boxShadow: "0 8px 25px rgba(102, 126, 234, 0.4)",
                                                            },
                                                        }}
                                                    >
                                                        Sign In
                                                    </Button>
                                                ) : (
                                                    <Box
                                                        sx={{
                                                            display: "flex",
                                                            justifyContent: "center",
                                                            alignItems: "center",
                                                            py: 1.5,
                                                        }}
                                                    >
                                                        <CircularProgress size={24} sx={{ color: "primary.main" }} />
                                                    </Box>
                                                )}
                                            </Box>

                                            {/* Request Demo Link */}
                                            <Box
                                                sx={{
                                                    textAlign: "center",
                                                    mt: 3,
                                                    pt: 3,
                                                    borderTop: "1px solid",
                                                    borderColor: "divider",
                                                }}
                                            >
                                                <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                                                    Interested in our platform?{" "}
                                                    <Typography
                                                        component="span"
                                                        onClick={() => setRequestDemoOpen(true)}
                                                        sx={{
                                                            color: "primary.main",
                                                            cursor: "pointer",
                                                            fontWeight: 600,
                                                            textDecoration: "none",
                                                            transition: "all 0.2s ease",
                                                            "&:hover": {
                                                                textDecoration: "underline",
                                                                color: "primary.dark",
                                                            },
                                                        }}
                                                    >
                                                        Request a demo
                                                    </Typography>
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Paper>
                    </Fade>
                </Container>
            </main>

            <ForgotPasswordModal open={forgotPasswordOpen} onClose={() => setForgotPasswordOpen(false)} />
            <RequestDemoModal open={requestDemoOpen} onClose={() => setRequestDemoOpen(false)} />
        </div>
    );
}
