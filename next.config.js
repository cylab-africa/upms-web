/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	i18n: {
		locales: ['en'],
		defaultLocale: 'en',
	},
}

module.exports = () => {
	const rewrites = () => {
		return [{
			source: "/api",
			destination: "http://localhost:3000",
		}];
	};
	return {
		rewrites,
	};
};

module.exports = {
	reactStrictMode: true,
	transpilePackages: ['@mui/x-charts', '@mui/x-date-pickers'],
};
