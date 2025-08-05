// /** @type {import('next').NextConfig} */
// const nextConfig = {
// 	reactStrictMode: true,
// 	i18n: {
// 		locales: ['en'],
// 		defaultLocale: 'en',
// 	},
// }

// module.exports = () => {
// 	const rewrites = () => {
// 		return [{
// 			source: "/api",
// 			destination: "http://localhost:3000",
// 		}];
// 	};
// 	return {
// 		rewrites,
// 	};
// };

// module.exports = {
// 	reactStrictMode: true,
// 	transpilePackages: ['@mui/x-charts', '@mui/x-date-pickers'],
// };

/** @type {import('next').NextConfig} */
const withBundleAnalyzer = require("@next/bundle-analyzer")({
    enabled: process.env.ANALYZE === "true",
});

const nextConfig = {
    images: {
        domains: ["drive.google.com", "lh3.googleusercontent.com"],
    },
    reactStrictMode: true,
    i18n: {
        locales: ["en"],
        defaultLocale: "en",
    },
    transpilePackages: ["@mui/x-charts", "@mui/x-date-pickers"],
    modularizeImports: {
        "@mui/material": {
            transform: "@mui/material/{{member}}",
        },
        "@mui/icons-material": {
            transform: "@mui/icons-material/{{member}}",
        },
    },
    swcMinify: true,
    async rewrites() {
        return [
            {
                source: "/api",
                destination: "http://localhost:3000",
            },
        ];
    },
};

module.exports = withBundleAnalyzer(nextConfig);
