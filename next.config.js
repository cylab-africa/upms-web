/** @type {import('next').NextConfig} */
const withBundleAnalyzer = require("@next/bundle-analyzer")({
    enabled: process.env.ANALYZE === "true",
});

const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "drive.google.com",
            },
            {
                protocol: "https",
                hostname: "lh3.googleusercontent.com",
            },
            {
                protocol: "https",
                hostname: "img.freepik.com",
            },
            {
                protocol: "https",
                hostname: "www.shutterstock.com",
            },
        ],
    },
    reactStrictMode: false,
    transpilePackages: ["@mui/x-charts", "@mui/x-date-pickers"],

    modularizeImports: {
        "@mui/material": {
            transform: "@mui/material/{{member}}",
        },
        "@mui/icons-material": {
            transform: "@mui/icons-material/{{member}}",
        },
    },

    experimental: {
        optimizePackageImports: ["@mui/material", "@mui/icons-material"],
    },
};

module.exports = withBundleAnalyzer(nextConfig);
