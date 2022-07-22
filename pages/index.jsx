import { Paper, Box, Typography } from '@mui/material'
import Button from '../components/Button/Button';
import Head from 'next/head'
import styles from '../styles/Home.module.scss'
import { useRouter } from 'next/router';
import Image from "next/image";

export default function Home() {
  const router = useRouter();
  const handleLoginBtn = () => {
    router.push("/login");
    console.log("here")
  }
  const handleAuthBtn = () => {
    router.push("/identity");
    console.log("here")
  }
  return (
    <div className={styles.container}>

      <Head>
        <title>CEB</title>
        <meta name="description" content="CMU Events Authenticator" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
     {/*  <Image className={styles.BackImage} src='/img/back.jpg' layout='responsive' width={"100vw"} height={"100vh"} alt="" /> */}
      <main className={styles.main}>
        <Paper className={styles.FadeBolock} elevation={2}>
          <Typography variant="h4" >
            Welcome to <a href="https://cmu.edu">CMU Events Authenticator</a>
          </Typography>
          <Box>
            <Button variant='contained' onClick={handleLoginBtn}>Login</Button>
          </Box>
        </Paper>
      </main>
    </div>
  )
}
