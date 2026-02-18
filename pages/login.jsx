import { ArrowBack, Email, Lock, Visibility, VisibilityOff } from "@mui/icons-material";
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
import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import ForgotPasswordModal from "../components/auth/ForgotPasswordModal";
import Button from "../components/ui/Button";
import { useAppContext } from "../context/AppContext";
import { useLoginMutation } from "../lib/features/auth/authApi";
import { setCredentials } from "../lib/features/auth/authSlice";
import NotificationManager from "../lib/NotificationManager";

export default function Login() {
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

    const [login, { isLoading: isLoginLoading }] = useLoginMutation();
    const dispatch = useDispatch();

    const validateForm = () => {
        let isValid = true;
        const newErrors = {
            email: "",
            password: "",
        };

        // Email validation
        const trimmedEmail = formData.email.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!trimmedEmail) {
            newErrors.email = "Email is required";
            isValid = false;
        } else if (!emailRegex.test(trimmedEmail)) {
            newErrors.email = "Please enter a valid email address";
            isValid = false;
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = "Password is required";
            isValid = false;
        } else if (formData.password.length < 8) {
            newErrors.password = "Password must be at least 8 characters";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleFormSubmit = async (e) => {
        e?.preventDefault();

        // Prevent double-submit while a request is in flight
        if (isLoginLoading) return;

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const userData = await login({
                email: formData.email.trim(),
                password: formData.password,
            }).unwrap();

            dispatch(setCredentials(userData));

            const roleRoutes = {
                admin: "/admin",
                coordinator: "/coordinator",
                viewer: "/viewer",
                event_admin: "/program_admin",
            };

            const route = roleRoutes[userData.data.role];

            if (route) {
                router.push(route);
            } else {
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
            }));

            NotificationManager.notify({
                message: errorMessage,
                type: "error",
            });
            setLoading(false);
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

    const togglePasswordVisibility = useCallback(() => {
        setShowPassword((prev) => !prev);
    }, []);

    return (
        <div style={{ padding: 0 }}>
            <Head>
                <title>UPMS | Login</title>
                <meta name="description" content="Upanzi Program Management System - Secure Login" />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            {/* Optimized background using Next.js Image (auto WebP/AVIF, responsive) */}
            <Image
                src="/img/upanzi-background.png"
                alt=""
                fill
                priority
                quality={75}
                sizes="100vw"
                style={{
                    objectFit: "cover",
                    objectPosition: "center",
                    zIndex: 0,
                }}
            />
            {/* Dark overlay */}
            <Box
                sx={{
                    position: "fixed",
                    inset: 0,
                    background: "linear-gradient(135deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 100%)",
                    zIndex: 0,
                }}
            />

            <main
                style={{
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "1rem",
                    position: "relative",
                    zIndex: 1,
                }}
            >
                <Container maxWidth="md">
                    <Fade in={true} timeout={600}>
                        <Paper
                            elevation={24}
                            sx={{
                                borderRadius: 4,
                                overflow: "hidden",
                                background: "rgba(255, 255, 255, 0.98)",
                                backdropFilter: "blur(10px)",
                                boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                            }}
                        >
                            <Grid container sx={{ minHeight: { xs: "auto", md: "520px" } }}>
                                {/* Left Panel - Logo & Branding */}
                                <Grid
                                    item
                                    xs={12}
                                    md={5}
                                    sx={{
                                        background: "linear-gradient(135deg, #33a76b 0%, #006631 100%)",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        p: { xs: 4, md: 5 },
                                        color: "white",
                                        position: "relative",
                                        overflow: "hidden",
                                    }}
                                >
                                    {/* Decorative circles */}
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: -50,
                                            right: -50,
                                            width: 200,
                                            height: 200,
                                            borderRadius: "50%",
                                            background: "rgba(255,255,255,0.08)",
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
                                                    marginBottom: "2rem",
                                                    transition: "transform 0.3s ease",
                                                }}
                                            >
                                                <Image
                                                    src="/img/Upanzi Network transparent logo.png"
                                                    alt="Upanzi Network Logo"
                                                    width={260}
                                                    height={87}
                                                    priority
                                                    style={{
                                                        maxWidth: "100%",
                                                        height: "auto",
                                                        filter: "brightness(0) invert(1)",
                                                    }}
                                                />
                                            </Link>
                                        </Tooltip>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                opacity: 0.85,
                                                fontWeight: 400,
                                                letterSpacing: 0.5,
                                                mt: 1,
                                            }}
                                        >
                                            Program Management System
                                        </Typography>
                                    </Box>
                                </Grid>

                                {/* Right Panel - Login Form */}
                                <Grid
                                    item
                                    xs={12}
                                    md={7}
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        p: { xs: 3, sm: 4, md: 5 },
                                    }}
                                >
                                    <Box sx={{ width: "100%", maxWidth: 380 }}>
                                        <Typography
                                            variant="h5"
                                            component="h2"
                                            sx={{
                                                fontWeight: 700,
                                                mb: 0.5,
                                                color: "text.primary",
                                            }}
                                        >
                                            Welcome back
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            sx={{
                                                color: "text.secondary",
                                                mb: 3.5,
                                            }}
                                        >
                                            Enter your credentials to access your account
                                        </Typography>

                                        <Box component="form" onSubmit={handleFormSubmit} noValidate>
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
                                                autoComplete="email"
                                                autoFocus
                                                error={Boolean(errors.email)}
                                                helperText={errors.email}
                                                value={formData.email}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <Email sx={{ color: "action.active", fontSize: 20 }} />
                                                        </InputAdornment>
                                                    ),
                                                }}
                                                sx={{
                                                    mb: 2.5,
                                                    "& .MuiOutlinedInput-root": {
                                                        borderRadius: 2,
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
                                                autoComplete="current-password"
                                                error={Boolean(errors.password)}
                                                helperText={errors.password}
                                                value={formData.password}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <Lock sx={{ color: "action.active", fontSize: 20 }} />
                                                        </InputAdornment>
                                                    ),
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton
                                                                aria-label="toggle password visibility"
                                                                onClick={togglePasswordVisibility}
                                                                edge="end"
                                                                size="small"
                                                            >
                                                                {showPassword ? (
                                                                    <VisibilityOff fontSize="small" />
                                                                ) : (
                                                                    <Visibility fontSize="small" />
                                                                )}
                                                            </IconButton>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                                sx={{
                                                    mb: 1.5,
                                                    "& .MuiOutlinedInput-root": {
                                                        borderRadius: 2,
                                                    },
                                                }}
                                            />

                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    justifyContent: "flex-end",
                                                    mb: 3,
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
                                                        fontSize: "0.813rem",
                                                        fontWeight: 500,
                                                        p: 0,
                                                        transition: "color 0.2s ease",
                                                        "&:hover": {
                                                            textDecoration: "underline",
                                                            color: "primary.dark",
                                                        },
                                                    }}
                                                >
                                                    Forgot Password?
                                                </Typography>
                                            </Box>

                                            <Button
                                                type="submit"
                                                fullWidth={true}
                                                disabled={isLoginLoading}
                                                sx={{
                                                    py: 1.5,
                                                    borderRadius: 2,
                                                    fontSize: "0.95rem",
                                                    fontWeight: 600,
                                                    textTransform: "none",
                                                    background: "linear-gradient(135deg, #33a76b 0%, #006631 100%)",
                                                    color: "#fff",
                                                    transition: "all 0.2s ease",
                                                    "&:hover": {
                                                        background: "linear-gradient(135deg, #009647 0%, #004d25 100%)",
                                                        boxShadow: "0 6px 20px rgba(0,150,71,0.35)",
                                                    },
                                                    "&:disabled": {
                                                        background: "linear-gradient(135deg, #33a76b 0%, #006631 100%)",
                                                        opacity: 0.7,
                                                    },
                                                }}
                                            >
                                                {isLoginLoading ? (
                                                    <CircularProgress size={22} sx={{ color: "#fff" }} />
                                                ) : (
                                                    "Sign In"
                                                )}
                                            </Button>
                                        </Box>
                                        <Link href="/">
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    justifyContent: "center",
                                                    mt: 4,
                                                    alignItems: "end",
                                                }}
                                            >
                                                <ArrowBack sx={{ fontSize: 16, color: "text.secondary", mr: 1 }} />
                                                Back to home
                                            </Box>
                                        </Link>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Paper>
                    </Fade>
                </Container>
            </main>

            <ForgotPasswordModal open={forgotPasswordOpen} onClose={() => setForgotPasswordOpen(false)} />
        </div>
    );
}
