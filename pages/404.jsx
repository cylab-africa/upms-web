import { Box, Button, Stack, Typography } from "@mui/material";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

export default function Custom404() {
    const router = useRouter();

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "background.default",
                textAlign: "center",
                px: 2,
            }}
        >
            <Head>
                <title>404 | Page Not Found</title>
            </Head>

            <Typography variant="h1" sx={{ fontSize: "6rem", fontWeight: 700, color: "primary.main" }}>
                404
            </Typography>

            <Typography variant="h5" sx={{ mt: 1, mb: 1, fontWeight: 500, color: "text.primary" }}>
                Page not found
            </Typography>

            <Typography variant="body1" sx={{ mb: 4, color: "text.secondary", maxWidth: 400 }}>
                The page you&apos;re looking for doesn&apos;t exist or has been moved.
            </Typography>

            <Stack direction="row" spacing={2}>
                <Button variant="outlined" color="primary" size="large" onClick={() => router.back()}>
                    Go Back
                </Button>
                <Link href="/" passHref legacyBehavior>
                    <Button variant="contained" color="primary" size="large">
                        Go to Home
                    </Button>
                </Link>
            </Stack>
        </Box>
    );
}
