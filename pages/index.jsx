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
} from "@mui/material";
import Button from "../components/Button/Button";
import Head from "next/head";
import NotificationManager from "../lib/NotificationManager";
import styles from "../styles/Home.module.scss";
import Link from "next/link";
import Image from "next/image";
import { setCredentials } from "../lib/features/auth/authSlice";
import { useLoginMutation } from "../lib/features/auth/authApiSlice";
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
    // const {setLoading} = useAppContext()
    const [isLoading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [errors, setErrors] = useState({
        email: "",
        password: "",
    });
    const [login, { isLoading: isLoginLoading }] = useLoginMutation();
    const dispatch = useDispatch();

    const handleFormSubmit = async (e) => {
        e?.preventDefault();
        setErrors({ email: "", password: "" });
        setLoading(true);

        const email = formData.email;
        const password = formData.password;

        try {
            const userData = await login({ email, password }).unwrap();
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
            console.log("Error response data:", err?.data.message[0]);
            NotificationManager.notify({
                message: err?.data.message[0],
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
                                        href={
                                            "https://www.africa.engineering.cmu.edu/research/upanzi/index.html"
                                        }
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
                                    <Box>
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
                                        />
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                py: 2,
                                            }}
                                        >
                                            {!isLoading && (
                                                <Button
                                                    onClick={handleFormSubmit}
                                                    type="submit"
                                                    fullWidth={true}
                                                >
                                                    Login
                                                </Button>
                                            )}
                                            {isLoading && (
                                                <CircularProgress
                                                    sx={{
                                                        color: "primary.main",
                                                    }}
                                                />
                                            )}
                                        </Box>
                                    </Box>
                                </Paper>
                            </Grid>
                        </Grid>
                    </Paper>
                </Container>
            </main>
        </div>
    );
}
