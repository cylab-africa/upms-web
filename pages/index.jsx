import { ArrowForward, CheckCircle, School, Groups, Assessment, Speed } from "@mui/icons-material";
import { Box, Button, Container, Grid, Typography, AppBar, Toolbar, Card, CardContent } from "@mui/material";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import RequestDemoModal from "../components/auth/RequestDemoModal";

export default function Home() {
    const [requestDemoOpen, setRequestDemoOpen] = useState(false);

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
            <Head>
                <title>UPMS | Upanzi Program Management System</title>
                <meta
                    name="description"
                    content="Streamline your program management with Upanzi - A comprehensive solution for educational programs"
                />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            {/* Header/Navbar */}
            <AppBar
                position="sticky"
                elevation={0}
                sx={{
                    bgcolor: "rgba(255, 255, 255, 0.98)",
                    backdropFilter: "blur(10px)",
                    borderBottom: "1px solid",
                    borderColor: "divider",
                }}
            >
                <Container maxWidth="lg">
                    <Toolbar sx={{ py: 1, px: { xs: 2, sm: 0 } }}>
                        <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1 }}>
                            <Image
                                src="/img/Upanzi Network transparent logo.png"
                                alt="Upanzi Network"
                                width={120}
                                height={40}
                                style={{ objectFit: "contain" }}
                            />
                        </Box>
                        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                            <Link href="/login" passHref legacyBehavior>
                                <Button
                                    variant="outlined"
                                    sx={{
                                        textTransform: "none",
                                        fontWeight: 600,
                                        borderRadius: 2,
                                    }}
                                >
                                    Sign In
                                </Button>
                            </Link>
                            <Button
                                onClick={() => setRequestDemoOpen(true)}
                                variant="contained"
                                sx={{
                                    textTransform: "none",
                                    fontWeight: 600,
                                    borderRadius: 2,
                                    background: "linear-gradient(135deg, #33a76b 0%, #006631 100%)",
                                    "&:hover": {
                                        background: "linear-gradient(135deg, #2d9460 0%, #005528 100%)",
                                    },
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
                    position: "relative",
                    background: "linear-gradient(135deg, #33a76b 0%, #006631 100%)",
                    color: "white",
                    py: { xs: 8, md: 12 },
                    overflow: "hidden",
                }}
            >
                {/* Decorative elements */}
                <Box
                    sx={{
                        position: "absolute",
                        top: -100,
                        right: -100,
                        width: 300,
                        height: 300,
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.1)",
                    }}
                />
                <Box
                    sx={{
                        position: "absolute",
                        bottom: -50,
                        left: -50,
                        width: 200,
                        height: 200,
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.05)",
                    }}
                />

                <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
                    <Grid container spacing={4} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <Typography
                                variant="h2"
                                sx={{
                                    fontWeight: 700,
                                    mb: 2,
                                    fontSize: { xs: "2.5rem", md: "3.5rem" },
                                }}
                            >
                                Streamline & Manage Programs
                            </Typography>
                            <Typography
                                variant="h6"
                                sx={{
                                    mb: 4,
                                    opacity: 0.95,
                                    fontWeight: 400,
                                    lineHeight: 1.6,
                                }}
                            >
                                A robust platform designed to streamline the organization and management of social
                                protection programs. Manage beneficiaries, configure subsidies, and coordinate teams
                                with powerful role-based access control.
                            </Typography>
                            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                                <Link href="/login" passHref legacyBehavior>
                                    <Button
                                        variant="outlined"
                                        size="large"
                                        sx={{
                                            bgcolor: "white",
                                            textTransform: "none",
                                            fontWeight: 600,
                                            px: 4,
                                            py: 1.5,
                                            borderRadius: 2,
                                            "&:hover": {
                                                bgcolor: "rgba(255,255,255,0.9)",
                                            },
                                        }}
                                    >
                                        Sign In
                                    </Button>
                                </Link>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                }}
                            >
                                <Image
                                    src="/img/dashboard.png"
                                    alt="Program Management"
                                    width={600}
                                    height={400}
                                    style={{
                                        maxWidth: "100%",
                                        height: "auto",
                                        borderRadius: "16px",
                                        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                                    }}
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </Container>
            </Box>

            {/* Features Section */}
            <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
                <Box sx={{ textAlign: "center", mb: 8 }}>
                    <Typography
                        variant="h3"
                        sx={{
                            fontWeight: 700,
                            mb: 2,
                            color: "text.primary",
                        }}
                    >
                        Key Features
                    </Typography>
                    <Typography variant="h6" sx={{ color: "text.secondary", maxWidth: 700, mx: "auto" }}>
                        Comprehensive tools for managing social protection programs and beneficiaries
                    </Typography>
                </Box>

                <Grid container spacing={4}>
                    {[
                        {
                            icon: <Groups sx={{ fontSize: 48 }} />,
                            title: "Beneficiary Management",
                            description:
                                "Manage detailed beneficiary profiles including UIN/VID, track subsidies, and authenticate participants with comprehensive data management.",
                        },
                        {
                            icon: <Assessment sx={{ fontSize: 48 }} />,
                            title: "Subsidy Configuration",
                            description:
                                "Add, edit, and remove product subsidies with flexible percentage discounts. Bulk import beneficiary and product data via CSV files.",
                        },
                        {
                            icon: <School sx={{ fontSize: 48 }} />,
                            title: "Multi-Step Program Creation",
                            description:
                                "Create programs with detailed information, team assignments, and file uploads through an intuitive multi-step interface.",
                        },
                        {
                            icon: <Speed sx={{ fontSize: 48 }} />,
                            title: "Role-Based Access Control",
                            description:
                                "Support for Admin, Program Admin, Coordinator, Viewer, and Integrator roles with granular permissions and dynamic team management.",
                        },
                    ].map((feature, index) => (
                        <Grid item xs={12} sm={6} md={3} key={index}>
                            <Card
                                sx={{
                                    height: "100%",
                                    textAlign: "center",
                                    p: 3,
                                    transition: "all 0.3s ease",
                                    "&:hover": {
                                        transform: "translateY(-8px)",
                                        boxShadow: "0 12px 24px rgba(0,0,0,0.15)",
                                    },
                                }}
                            >
                                <Box sx={{ color: "#33a76b", mb: 2 }}>{feature.icon}</Box>
                                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                    {feature.title}
                                </Typography>
                                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                                    {feature.description}
                                </Typography>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>

            {/* How It Works Section */}
            <Box sx={{ bgcolor: "grey.50", py: { xs: 8, md: 12 } }}>
                <Container maxWidth="lg">
                    <Box sx={{ textAlign: "center", mb: 8 }}>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 700,
                                mb: 2,
                                color: "text.primary",
                            }}
                        >
                            How It Works
                        </Typography>
                        <Typography variant="h6" sx={{ color: "text.secondary", maxWidth: 700, mx: "auto" }}>
                            Get started with UPMS in three simple steps
                        </Typography>
                    </Box>

                    <Grid container spacing={4}>
                        {[
                            {
                                step: "01",
                                title: "Create Programs",
                                description:
                                    "Set up social protection programs with basic information, assign coordinators and integrators, and upload beneficiary data via CSV files.",
                            },
                            {
                                step: "02",
                                title: "Manage Beneficiaries",
                                description:
                                    "Track beneficiary profiles with UIN/VID identifiers, configure product subsidies with percentage discounts, and manage personal information through inline editing.",
                            },
                            {
                                step: "03",
                                title: "Verify Eligibility",
                                description:
                                    "Authenticate beneficiaries using biometric verification (MOSIP integration) or manual authentication to verify eligibility and ensure secure benefit distribution.",
                            },
                        ].map((item, index) => (
                            <Grid item xs={12} md={4} key={index}>
                                <Card
                                    sx={{
                                        height: "100%",
                                        p: 4,
                                        position: "relative",
                                        overflow: "visible",
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            position: "absolute",
                                            top: -20,
                                            left: 20,
                                            fontSize: "3rem",
                                            fontWeight: 700,
                                            color: "#33a76b",
                                            opacity: 0.2,
                                        }}
                                    >
                                        {item.step}
                                    </Typography>
                                    <CardContent sx={{ pt: 4 }}>
                                        <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                                            {item.title}
                                        </Typography>
                                        <Typography variant="body1" sx={{ color: "text.secondary" }}>
                                            {item.description}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* Use Cases Section */}
            <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
                <Box sx={{ textAlign: "center", mb: 8 }}>
                    <Typography
                        variant="h3"
                        sx={{
                            fontWeight: 700,
                            mb: 2,
                            color: "text.primary",
                        }}
                    >
                        Success Stories
                    </Typography>
                    <Typography variant="h6" sx={{ color: "text.secondary", maxWidth: 700, mx: "auto" }}>
                        Real-world implementations of the Upanzi Program Management System
                    </Typography>
                </Box>

                <Grid container spacing={4}>
                    <Grid item xs={12} md={6}>
                        <Card
                            sx={{
                                height: "100%",
                                p: 4,
                                border: "2px solid",
                                borderColor: "#33a76b",
                            }}
                        >
                            <Box sx={{ mb: 3 }}>
                                <Image
                                    src="/img/Upanzi Network transparent logo.png"
                                    alt="CMU-Africa"
                                    width={150}
                                    height={50}
                                    style={{ objectFit: "contain" }}
                                />
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                                Bridge Program at CMU-Africa
                            </Typography>
                            <Typography variant="body1" sx={{ color: "text.secondary", mb: 3 }}>
                                CMU-Africa&apos;s Bridge Program is a free, six-week intensive graduate study
                                preparation program that has hosted 276 students preparing for technical graduate
                                studies. UPMS helps manage program participants, track eligibility, configure subsidies
                                for transportation and refreshments, and coordinate between program administrators and
                                coordinators.
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                {[
                                    "Multi-step program creation with team assignments",
                                    "Bulk beneficiary import via CSV files",
                                    "Flexible subsidy management with percentage discounts",
                                    "Role-based access for coordinators and admins",
                                ].map((point, index) => (
                                    <Box key={index} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <CheckCircle sx={{ color: "#33a76b", fontSize: 20 }} />
                                        <Typography variant="body2">{point}</Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Card sx={{ height: "100%", p: 4 }}>
                            <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                                Social Protection Programs
                            </Typography>
                            <Typography variant="body1" sx={{ color: "text.secondary", mb: 3 }}>
                                Government agencies and NGOs leverage UPMS to manage social protection programs, track
                                beneficiaries, configure subsidies, and ensure transparent distribution of benefits to
                                eligible participants.
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                {[
                                    "Program status control (approve, reject, pending)",
                                    "Comprehensive audit logs for transparency",
                                    "Dynamic user and role management",
                                    "CSV-based bulk data import and export",
                                ].map((point, index) => (
                                    <Box key={index} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <CheckCircle sx={{ color: "#33a76b", fontSize: 20 }} />
                                        <Typography variant="body2">{point}</Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Card>
                    </Grid>
                </Grid>
            </Container>

            {/* CTA Section */}
            <Box
                sx={{
                    background: "linear-gradient(135deg, #33a76b 0%, #006631 100%)",
                    color: "white",
                    py: { xs: 8, md: 10 },
                }}
            >
                <Container maxWidth="md" sx={{ textAlign: "center" }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
                        Ready to Streamline Your Social Protection Programs?
                    </Typography>
                    <Typography variant="h6" sx={{ mb: 4, opacity: 0.95 }}>
                        Join organizations using UPMS to manage beneficiaries and programs efficiently
                    </Typography>
                    <Button
                        onClick={() => setRequestDemoOpen(true)}
                        variant="contained"
                        size="large"
                        endIcon={<ArrowForward />}
                        sx={{
                            bgcolor: "white",
                            color: "#006631",
                            textTransform: "none",
                            fontWeight: 600,
                            px: 6,
                            py: 2,
                            fontSize: "1.1rem",
                            borderRadius: 2,
                            "&:hover": {
                                bgcolor: "rgba(255,255,255,0.9)",
                            },
                        }}
                    >
                        Request a Demo
                    </Button>
                </Container>
            </Box>

            {/* Footer */}
            <Box sx={{ bgcolor: "grey.900", color: "white", py: 6 }}>
                <Container maxWidth="lg">
                    <Grid container spacing={4}>
                        <Grid item xs={12} md={6}>
                            <Image
                                src="/img/Upanzi Network transparent logo.png"
                                alt="Upanzi Network"
                                width={150}
                                height={50}
                                style={{
                                    objectFit: "contain",
                                    filter: "brightness(0) invert(1)",
                                }}
                            />
                            <Typography variant="body2" sx={{ mt: 2, opacity: 0.7 }}>
                                UPMS - A robust platform for managing social protection programs, beneficiaries, and
                                subsidies with role-based access control.
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                Quick Links
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                <Link href="/login" style={{ color: "inherit", textDecoration: "none" }}>
                                    <Typography variant="body2" sx={{ opacity: 0.7, "&:hover": { opacity: 1 } }}>
                                        Sign In
                                    </Typography>
                                </Link>
                                <Typography
                                    variant="body2"
                                    onClick={() => setRequestDemoOpen(true)}
                                    sx={{
                                        opacity: 0.7,
                                        cursor: "pointer",
                                        "&:hover": { opacity: 1 },
                                    }}
                                >
                                    Request a Demo
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                Contact
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.7 }}>
                                Carnegie Mellon University Africa
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.7, mt: 1 }}>
                                Kigali, Rwanda
                            </Typography>
                        </Grid>
                    </Grid>
                    <Box sx={{ borderTop: "1px solid rgba(255,255,255,0.1)", mt: 4, pt: 4, textAlign: "center" }}>
                        <Typography variant="body2" sx={{ opacity: 0.5 }}>
                            © {new Date().getFullYear()} Upanzi Network. All rights reserved.
                        </Typography>
                    </Box>
                </Container>
            </Box>

            {/* Request Demo Modal */}
            <RequestDemoModal open={requestDemoOpen} onClose={() => setRequestDemoOpen(false)} />
        </Box>
    );
}
