import Head from 'next/head'

export default function Meta({ title="CMU Identity"}) {
	return <Head>
		<title>{title}</title>
		<meta name="description" content="CMU Identity app for authenticating with biometrics" />
		<link rel="icon" href="/favicon.ico" />
		<meta charSet="utf-8" />
		<meta name="viewport" content="initial-scale=1, width=device-width" />
	</Head>
}