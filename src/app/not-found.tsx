import Link from "next/link";

import styles from "./not-found.module.css";

export default function NotFound() {
	return (
		<main className={styles.container}>
			<h1 className={styles.code}>404</h1>
			<p className={styles.message}>This page could not be found.</p>
			<Link className={styles.link} href="/">
				Back to home
			</Link>
		</main>
	);
}
