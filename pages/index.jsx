import { Paper, Box, Typography } from '@mui/material'
import Button from '../components/Button/Button';
import Head from 'next/head';
import styles from '../styles/Home.module.scss'
import { useRouter } from 'next/router';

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
		backgroundImage: "url('/img/back.jpg')",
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
	FadeBolock: {
		display: "flex",
		flexDirection: "column",
		justifyContent: "center",
		padding: "3em",
		zIndex: 5,
		backgroundColor: "#000000c7",
		color: "#fff",
	}
};

export default function Home() {
	const router = useRouter();
	const handleLoginBtn = () => {
		router.push("/login");
	}

	return (
		<div className={styles.container}>
			<Head>
				<title>CEB</title>
				<meta name="description" content="Upanzi Events Authenticator" />
				<link rel="icon" href="/favicon.ico" />
			</Head>
			<main className={styles.main} style={style.main}>
				<Paper style={style.FadeBolock} elevation={2}>
					<Typography variant="h4" >
						Welcome to <a href="https://www.africa.engineering.cmu.edu/research/upanzi/index.html">Upanzi Events Authenticator</a>
					</Typography>
					<Box>
						<Button variant='contained' onClick={handleLoginBtn}>Login</Button>
					</Box>
				</Paper>
			</main>
		</div>
	)
};