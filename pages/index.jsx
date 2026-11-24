import {
    ArrowForward,
    Assessment,
    CheckCircle,
    Fingerprint,
    Groups,
    ManageAccounts,
    Security,
    TrendingUp,
} from "@mui/icons-material";
import { AppBar, Box, Button, Card, Chip, Container, Grid2, Stack, Toolbar, Typography } from "@mui/material";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import RequestDemoModal from "../components/auth/RequestDemoModal";

const FEATURES = [
    {
        icon: <Groups />,
        title: "Beneficiary Management",
        description:
            "Enroll thousands of beneficiaries with UIN/VID identifiers, track subsidy allocations, and maintain profiles through bulk CSV import or manual entry.",
    },
    {
        icon: <Assessment />,
        title: "Subsidy Configuration",
        description:
            "Define product subsidies with flexible percentage discounts per beneficiary. Manage entitlements across multiple programs with full audit history.",
    },
    {
        icon: <Fingerprint />,
        title: "Biometric Verification",
        description:
            "Authenticate beneficiaries using MOSIP-integrated biometric verification or manual review — ensuring secure, tamper-proof eligibility confirmation.",
    },
    {
        icon: <ManageAccounts />,
        title: "Team Coordination",
        description:
            "Assign coordinators and integrators to programs dynamically. Role-based permissions ensure every team member sees only what they need.",
    },
    {
        icon: <Security />,
        title: "Role-Based Access Control",
        description:
            "Five distinct roles — Admin, Program Admin, Coordinator, Viewer, Integrator — each with granular permissions tailored to their responsibilities.",
    },
    {
        icon: <TrendingUp />,
        title: "Reports & Audit Logs",
        description:
            "Track every action with comprehensive audit logs. Generate reports on program status, verification rates, and distribution outcomes.",
    },
];

const STEPS = [
    {
        step: "01",
        title: "Create a Program",
        description:
            "Set up a program in minutes using a guided 3-step wizard. Add basic details, assign your team, and upload beneficiary and product data via CSV.",
    },
    {
        step: "02",
        title: "Enroll Beneficiaries",
        description:
            "Import beneficiaries in bulk or add them manually. Configure individual subsidy entitlements and verify identity documents for each participant.",
    },
    {
        step: "03",
        title: "Verify & Distribute",
        description:
            "Authenticate beneficiaries using biometric or manual methods. Track verification status and ensure benefits reach only eligible, verified participants.",
    },
];

const CASE_STUDY_POINTS = [
    "The participant list was uploaded from a CSV, and each of the 276 students became a beneficiary of the program.",
    "Students proved who they were with fingerprint or face recognition, with manual verification as the fallback when those didn't work.",
    "UPMS was the single source of truth for membership: a student who isn't in the program can't claim any service.",
    "Coordinators and administrators could see who had been verified, and every action was recorded in the audit log.",
];

export default function Home() {
    const [requestDemoOpen, setRequestDemoOpen] = useState(false);

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#fff" }}>
            <Head>
                <title>UPMS — Upanzi Program Management System</title>
                <meta
                    name="description"
                    content="UPMS is an end-to-end platform for running social protection programs — enroll beneficiaries, configure subsidies, verify eligibility, and coordinate teams."
                />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            {/* Navbar */}
            <AppBar
                position="sticky"
                elevation={0}
                sx={{
                    bgcolor: "rgba(255,255,255,0.96)",
                    backdropFilter: "blur(12px)",
                    borderBottom: "1px solid rgba(0,0,0,0.07)",
                    color: "text.primary",
                }}
            >
                <Container maxWidth="lg">
                    <Toolbar sx={{ py: 1, px: { xs: 1, md: 0 }, minHeight: { xs: 64, sm: 70 } }}>
                        <Box sx={{ flexGrow: 1 }}>
                            <Image
                                src="/img/Upanzi Network transparent logo.png"
                                alt="Upanzi Network"
                                width={130}
                                height={44}
                                style={{ objectFit: "contain", maxWidth: "120px" }}
                            />
                        </Box>
                        <Box sx={{ display: "flex", gap: { xs: 1, sm: 2 }, alignItems: "center" }}>
                            <Link href="/login" passHref legacyBehavior>
                                <Button
                                    variant="text"
                                    sx={{
                                        textTransform: "none",
                                        fontWeight: 600,
                                        color: "text.primary",
                                        fontSize: { xs: "0.85rem", sm: "0.9rem" },
                                        "&:hover": { bgcolor: "rgba(0,0,0,0.04)" },
                                    }}
                                >
                                    Sign In
                                </Button>
                            </Link>
                            <Button
                                onClick={() => setRequestDemoOpen(true)}
                                variant="contained"
                                size="small"
                                sx={{
                                    textTransform: "none",
                                    fontWeight: 700,
                                    borderRadius: "8px",
                                    fontSize: { xs: "0.8rem", sm: "0.875rem" },
                                    px: { xs: 2, sm: 2.5 },
                                    py: 1,
                                    bgcolor: "#009647",
                                    boxShadow: "none",
                                    "&:hover": { bgcolor: "#007a3a", boxShadow: "none" },
                                }}
                            >
                                Request a Demo
                            </Button>
                        </Box>
                    </Toolbar>
                </Container>
            </AppBar>

            {/* Hero Section */}
            <Box
                sx={{
                    background: "linear-gradient(180deg, #f0f7f2 0%, #ffffff 60%)",
                    pt: { xs: 10, md: 10 },
                    pb: 0,
                }}
            >
                {/* Text content */}
                <Container maxWidth="md" sx={{ textAlign: "center" }}>
                    <Typography
                        component="h1"
                        sx={{
                            fontWeight: 800,
                            fontSize: { xs: "2rem", sm: "2.75rem", md: "3.75rem" },
                            lineHeight: 1.1,
                            letterSpacing: "-0.03em",
                            color: "text.primary",
                            mb: 2.5,
                        }}
                    >
                        Manage Programs.
                        <br />
                        Empower Beneficiaries.
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: { xs: "1rem", sm: "1.1rem", md: "1.15rem" },
                            color: "text.secondary",
                            maxWidth: 560,
                            mx: "auto",
                            lineHeight: 1.7,
                            mb: 4.5,
                        }}
                    >
                        End-to-end platform for social protection programs — enrollment, subsidies, verification, and
                        team coordination, all in one place.
                    </Typography>
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={2}
                        justifyContent="center"
                        alignItems="center"
                        mb={{ xs: 5, md: 6 }}
                    >
                        <Link href="/login" passHref legacyBehavior>
                            <Button
                                variant="contained"
                                size="large"
                                endIcon={<ArrowForward />}
                                sx={{
                                    bgcolor: "#009647",
                                    color: "#fff",
                                    textTransform: "none",
                                    fontWeight: 700,
                                    px: 4,
                                    py: 1.5,
                                    borderRadius: "10px",
                                    fontSize: "1rem",
                                    boxShadow: "0 4px 16px rgba(0,150,71,0.3)",
                                    "&:hover": {
                                        bgcolor: "#007a3a",
                                        boxShadow: "0 6px 20px rgba(0,150,71,0.4)",
                                    },
                                }}
                            >
                                Get Started
                            </Button>
                        </Link>
                        <Button
                            onClick={() => setRequestDemoOpen(true)}
                            variant="outlined"
                            size="large"
                            sx={{
                                color: "text.primary",
                                borderColor: "rgba(0,0,0,0.2)",
                                textTransform: "none",
                                fontWeight: 600,
                                px: 4,
                                py: 1.5,
                                borderRadius: "10px",
                                fontSize: "1rem",
                                "&:hover": {
                                    borderColor: "rgba(0,0,0,0.4)",
                                    bgcolor: "rgba(0,0,0,0.03)",
                                },
                            }}
                        >
                            Request a Demo
                        </Button>
                    </Stack>
                </Container>

                {/* Video */}
                <Container maxWidth="lg">
                    <Box
                        sx={{
                            borderRadius: "14px 14px 0 0",
                            overflow: "hidden",
                            boxShadow: "0 8px 48px rgba(0,0,0,0.14)",
                            border: "1px solid rgba(0,0,0,0.08)",
                            borderBottom: "none",
                        }}
                    >
                        <Box
                            component="video"
                            autoPlay
                            muted
                            loop
                            playsInline
                            poster="/img/dashboard.png"
                            sx={{
                                width: "100%",
                                display: "block",
                                maxHeight: { xs: 260, sm: 440, md: 640 },
                                objectFit: "cover",
                                objectPosition: "top",
                            }}
                        >
                            <source src="/demo/upms-demo-video.mp4" type="video/mp4" />
                        </Box>
                    </Box>
                </Container>
            </Box>

            {/* Features Section */}
            <Box sx={{ bgcolor: "#f8faf8", py: { xs: 8, md: 14 } }}>
                <Container maxWidth="lg">
                    <Box sx={{ textAlign: "center", mb: { xs: 6, md: 10 } }}>
                        <Typography
                            sx={{
                                display: "inline-block",
                                color: "#009647",
                                fontWeight: 700,
                                fontSize: "0.72rem",
                                letterSpacing: "0.12em",
                                textTransform: "uppercase",
                                mb: 2,
                            }}
                        >
                            Platform Capabilities
                        </Typography>
                        <Typography
                            variant="h2"
                            sx={{
                                fontWeight: 800,
                                fontSize: { xs: "1.75rem", sm: "2.25rem", md: "2.75rem" },
                                letterSpacing: "-0.025em",
                                mb: 2,
                                color: "text.primary",
                            }}
                        >
                            Everything you need to run programs at scale
                        </Typography>
                        <Typography
                            sx={{
                                color: "text.secondary",
                                fontSize: { xs: "1rem", md: "1.05rem" },
                                maxWidth: 520,
                                mx: "auto",
                                lineHeight: 1.7,
                            }}
                        >
                            From enrollment to distribution, UPMS covers every step of the program lifecycle.
                        </Typography>
                    </Box>

                    <Grid2 container spacing={{ xs: 2, md: 3 }}>
                        {FEATURES.map((feature) => (
                            <Grid2 key={feature.title} size={{ xs: 12, sm: 6, md: 4 }}>
                                <Card
                                    elevation={0}
                                    sx={{
                                        height: "100%",
                                        p: { xs: 3, md: 3.5 },
                                        bgcolor: "#fff",
                                        border: "1px solid rgba(0,0,0,0.07)",
                                        borderRadius: "14px",
                                        transition: "all 0.2s ease",
                                        "&:hover": {
                                            borderColor: "#009647",
                                            boxShadow: "0 8px 32px rgba(0,150,71,0.1)",
                                            transform: "translateY(-4px)",
                                        },
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: 46,
                                            height: 46,
                                            borderRadius: "12px",
                                            bgcolor: "rgba(0,150,71,0.09)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            color: "#009647",
                                            mb: 2.5,
                                        }}
                                    >
                                        {feature.icon}
                                    </Box>
                                    <Typography
                                        sx={{ fontWeight: 700, fontSize: "0.975rem", mb: 1, color: "text.primary" }}
                                    >
                                        {feature.title}
                                    </Typography>
                                    <Typography sx={{ color: "text.secondary", fontSize: "0.875rem", lineHeight: 1.7 }}>
                                        {feature.description}
                                    </Typography>
                                </Card>
                            </Grid2>
                        ))}
                    </Grid2>
                </Container>
            </Box>

            {/* How It Works Section */}
            <Box sx={{ bgcolor: "#fff", py: { xs: 8, md: 14 } }}>
                <Container maxWidth="lg">
                    <Box sx={{ textAlign: "center", mb: { xs: 6, md: 10 } }}>
                        <Typography
                            sx={{
                                display: "inline-block",
                                color: "#009647",
                                fontWeight: 700,
                                fontSize: "0.72rem",
                                letterSpacing: "0.12em",
                                textTransform: "uppercase",
                                mb: 2,
                            }}
                        >
                            How It Works
                        </Typography>
                        <Typography
                            variant="h2"
                            sx={{
                                fontWeight: 800,
                                fontSize: { xs: "1.75rem", sm: "2.25rem", md: "2.75rem" },
                                letterSpacing: "-0.025em",
                                mb: 2,
                                color: "text.primary",
                            }}
                        >
                            Up and running in three steps
                        </Typography>
                        <Typography
                            sx={{
                                color: "text.secondary",
                                fontSize: { xs: "1rem", md: "1.05rem" },
                                maxWidth: 480,
                                mx: "auto",
                                lineHeight: 1.7,
                            }}
                        >
                            Designed for immediate deployment — no lengthy setup, no complexity.
                        </Typography>
                    </Box>

                    <Grid2 container spacing={{ xs: 3, md: 4 }}>
                        {STEPS.map((item) => (
                            <Grid2 key={item.step} size={{ xs: 12, md: 4 }}>
                                <Box
                                    sx={{
                                        p: { xs: 3.5, md: 4 },
                                        borderRadius: "14px",
                                        border: "1px solid rgba(0,0,0,0.07)",
                                        height: "100%",
                                        position: "relative",
                                        overflow: "hidden",
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            fontSize: "5rem",
                                            fontWeight: 900,
                                            lineHeight: 1,
                                            color: "#009647",
                                            opacity: 0.08,
                                            mb: 2,
                                            letterSpacing: "-0.05em",
                                            userSelect: "none",
                                        }}
                                    >
                                        {item.step}
                                    </Typography>
                                    <Typography
                                        sx={{ fontWeight: 700, fontSize: "1.05rem", mb: 1.5, color: "text.primary" }}
                                    >
                                        {item.title}
                                    </Typography>
                                    <Typography sx={{ color: "text.secondary", fontSize: "0.9rem", lineHeight: 1.75 }}>
                                        {item.description}
                                    </Typography>
                                </Box>
                            </Grid2>
                        ))}
                    </Grid2>
                </Container>
            </Box>

            {/* Case Study Section */}
            <Box sx={{ bgcolor: "#f8faf8", py: { xs: 8, md: 14 } }}>
                <Container maxWidth="lg">
                    <Grid2 container spacing={{ xs: 4, md: 10 }} alignItems="center">
                        <Grid2 size={{ xs: 12, md: 5 }}>
                            <Typography
                                sx={{
                                    color: "#009647",
                                    fontWeight: 700,
                                    fontSize: "0.72rem",
                                    letterSpacing: "0.12em",
                                    textTransform: "uppercase",
                                    mb: 2,
                                }}
                            >
                                Case Study
                            </Typography>
                            <Typography
                                variant="h2"
                                sx={{
                                    fontWeight: 800,
                                    fontSize: { xs: "1.75rem", sm: "2.25rem", md: "2.5rem" },
                                    letterSpacing: "-0.025em",
                                    mb: 3,
                                    lineHeight: 1.2,
                                    color: "text.primary",
                                }}
                            >
                                One source of truth for the CMU-Africa Bridge Program
                            </Typography>
                            <Typography
                                sx={{
                                    color: "text.secondary",
                                    fontSize: "0.975rem",
                                    lineHeight: 1.8,
                                    mb: 4,
                                }}
                            >
                                Carnegie Mellon University Africa&apos;s Bridge Program is a free, six-week intensive
                                graduate preparation course that provides transportation and refreshments to its
                                students. The challenge was making sure those services reached enrolled students, and
                                only them. UPMS became the program&apos;s official record of who belongs, and the
                                place where every student was verified before receiving a service.
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.75 }}>
                                {CASE_STUDY_POINTS.map((point) => (
                                    <Box key={point} sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                                        <CheckCircle
                                            sx={{ color: "#009647", fontSize: 20, mt: "2px", flexShrink: 0 }}
                                        />
                                        <Typography sx={{ fontSize: "0.9rem", color: "text.secondary" }}>
                                            {point}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Grid2>
                        <Grid2 size={{ xs: 12, md: 7 }}>
                            <Box
                                sx={{
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                    boxShadow: "0 24px 64px rgba(0,0,0,0.12)",
                                    border: "1px solid rgba(0,0,0,0.07)",
                                }}
                            >
                                <Image
                                    src="/img/dashboard.png"
                                    alt="UPMS Dashboard"
                                    width={800}
                                    height={500}
                                    style={{ width: "100%", height: "auto", display: "block" }}
                                />
                            </Box>
                        </Grid2>
                    </Grid2>
                </Container>
            </Box>

            {/* CTA Section */}
            <Box
                sx={{
                    background: "linear-gradient(150deg, #0a7a3e 0%, #006631 50%, #004d25 100%)",
                    color: "white",
                    py: { xs: 8, md: 14 },
                    position: "relative",
                    overflow: "hidden",
                }}
            >
                <Box
                    sx={{
                        position: "absolute",
                        top: "-50%",
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: "70%",
                        height: "100%",
                        background: "radial-gradient(ellipse, rgba(51,167,107,0.3) 0%, transparent 70%)",
                        pointerEvents: "none",
                    }}
                />
                <Container maxWidth="sm" sx={{ textAlign: "center", position: "relative", zIndex: 1 }}>
                    <Typography
                        variant="h2"
                        sx={{
                            fontWeight: 800,
                            mb: 2.5,
                            fontSize: { xs: "1.75rem", sm: "2.25rem", md: "2.75rem" },
                            letterSpacing: "-0.025em",
                            lineHeight: 1.2,
                            color: "#fff",
                        }}
                    >
                        Ready to streamline your programs?
                    </Typography>
                    <Typography
                        sx={{
                            mb: 5,
                            color: "rgba(255,255,255,0.72)",
                            fontSize: { xs: "1rem", md: "1.1rem" },
                            lineHeight: 1.7,
                        }}
                    >
                        Join organizations using UPMS to manage beneficiaries and run programs with confidence.
                    </Typography>
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={2}
                        justifyContent="center"
                        alignItems="center"
                    >
                        <Button
                            onClick={() => setRequestDemoOpen(true)}
                            variant="contained"
                            size="large"
                            endIcon={<ArrowForward />}
                            sx={{
                                bgcolor: "#fff",
                                color: "#006631",
                                textTransform: "none",
                                fontWeight: 700,
                                px: 4,
                                py: 1.5,
                                fontSize: "1rem",
                                borderRadius: "10px",
                                boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                                "&:hover": {
                                    bgcolor: "rgba(255,255,255,0.92)",
                                    boxShadow: "0 6px 24px rgba(0,0,0,0.2)",
                                },
                            }}
                        >
                            Request a Demo
                        </Button>
                        <Link href="/login" passHref legacyBehavior>
                            <Button
                                variant="outlined"
                                size="large"
                                sx={{
                                    color: "#fff",
                                    borderColor: "rgba(255,255,255,0.4)",
                                    borderWidth: "1.5px",
                                    textTransform: "none",
                                    fontWeight: 600,
                                    px: 4,
                                    py: 1.5,
                                    fontSize: "1rem",
                                    borderRadius: "10px",
                                    "&:hover": {
                                        borderColor: "#fff",
                                        borderWidth: "1.5px",
                                        bgcolor: "rgba(255,255,255,0.08)",
                                    },
                                }}
                            >
                                Sign In
                            </Button>
                        </Link>
                    </Stack>
                </Container>
            </Box>

            {/* Footer */}
            <Box
                sx={{
                    bgcolor: "#070d07",
                    color: "white",
                    borderTop: "1px solid rgba(255,255,255,0.06)",
                }}
            >
                <Container maxWidth="lg">
                    <Box
                        sx={{
                            py: { xs: 4, md: 5 },
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: { xs: 3, md: 0 },
                        }}
                    >
                        {/* Logo */}
                        <Image
                            src="/img/Upanzi Network transparent logo.png"
                            alt="Upanzi Network"
                            width={110}
                            height={36}
                            style={{
                                objectFit: "contain",
                                filter: "brightness(0) invert(1)",
                                opacity: 0.7,
                            }}
                        />

                        {/* Links */}
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: { xs: 2.5, md: 4 },
                                flexWrap: "wrap",
                            }}
                        >
                            <Link href="/login" style={{ color: "inherit", textDecoration: "none" }}>
                                <Typography
                                    variant="body2"
                                    sx={{
                                        fontSize: "0.85rem",
                                        opacity: 0.6,
                                        transition: "opacity 0.15s",
                                        "&:hover": { opacity: 0.85 },
                                    }}
                                >
                                    Sign In
                                </Typography>
                            </Link>
                            <Typography
                                variant="body2"
                                onClick={() => setRequestDemoOpen(true)}
                                sx={{
                                    fontSize: "0.85rem",
                                    opacity: 0.6,
                                    cursor: "pointer",
                                    transition: "opacity 0.15s",
                                    "&:hover": { opacity: 0.85 },
                                }}
                            >
                                Request Demo    
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{ fontSize: "0.85rem", opacity: 0.6 }}
                            >
                                CMU-Africa · Kigali, Rwanda
                            </Typography>
                        </Box>

                        {/* Copyright */}
                        <Typography
                            variant="body2"
                            sx={{ fontSize: "0.8rem", opacity: 0.6}}
                        >
                            © {new Date().getFullYear()} Upanzi DPI Network 
                        </Typography>
                    </Box>
                </Container>
            </Box>

            <RequestDemoModal open={requestDemoOpen} onClose={() => setRequestDemoOpen(false)} />
        </Box>
    );
}
