import Meta from '../Meta'
import styles from './layout.module.scss'

export default function Layout({ children }) {
	return (
		<>
			<Meta />
			<main className={styles.main}>{children}</main>
		</>
	)
}