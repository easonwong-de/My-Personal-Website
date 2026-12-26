"use client";

import Link from "next/link";
import { useState } from "react";

import type { NavItem } from "@/data/site";

import styles from "./Header.module.css";

interface HeaderProps {
	mode?: "home" | "subpage";
	navItems?: readonly NavItem[];
	currentTitle?: string;
	currentHref?: string;
}

export function Header({
	mode = "home",
	navItems = [],
	currentTitle,
	currentHref,
}: HeaderProps) {
	const [isOpen, setIsOpen] = useState(false);

	if (mode === "subpage") {
		return (
			<header
				className={`${styles.header} ${styles.headerHeight} ${styles.subpage}`}
			>
				<div className={styles.headerMenu}>
					<nav className={styles.headerFlex} aria-label="Breadcrumb">
						<div className={styles.headerIndexBox}>
							<div
								className={`${styles.headerIndexWrapper} ${styles.headerHeight}`}
							>
								<Link
									className={styles.headerIndex}
									href="/"
									aria-label="Home"
								>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="24"
										height="24"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
									>
										<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
										<polyline points="9 22 9 12 15 12 15 22" />
									</svg>
								</Link>
							</div>
							{currentTitle && currentHref && (
								<div
									className={`${styles.headerIndexWrapper} ${styles.headerHeight}`}
								>
									<Link
										className={styles.headerIndex}
										href={currentHref}
									>
										{currentTitle}
									</Link>
								</div>
							)}
						</div>
					</nav>
				</div>
			</header>
		);
	}

	return (
		<header
			className={`${styles.header} ${styles.headerHeight} ${isOpen ? styles.opened : ""}`}
		>
			<div className={`${styles.headerTitle} ${styles.headerHeight}`}>
				<div
					className={`${styles.headerFlex} ${styles.menuToggleWrapper} ${styles.headerHeight}`}
				>
					<button
						type="button"
						className={styles.menuToggleButton}
						aria-label={
							isOpen
								? "Close navigation menu"
								: "Open navigation menu"
						}
						aria-expanded={isOpen}
						onClick={() => setIsOpen((prev) => !prev)}
					>
						{isOpen ? (
							<svg
								className={styles.menuToggle}
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<line x1="18" y1="6" x2="6" y2="18" />
								<line x1="6" y1="6" x2="18" y2="18" />
							</svg>
						) : (
							<svg
								className={styles.menuToggle}
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<path d="M6 9l6 6 6-6" />
							</svg>
						)}
					</button>
				</div>
			</div>
			<div className={styles.headerMenu}>
				<nav
					className={`${styles.headerFlex} ${styles.headerFlexAdaptive}`}
					aria-label="Main navigation"
				>
					<div
						className={`${styles.headerIndexBox} ${styles.headerFlex} ${styles.headerFlexAdaptive}`}
					>
						{navItems.map((item) => (
							<div
								key={item.href}
								className={`${styles.headerIndexWrapper} ${styles.headerHeight}`}
							>
								<a
									className={styles.headerIndex}
									href={item.href}
									onClick={() => setIsOpen(false)}
								>
									{item.label}
								</a>
							</div>
						))}
					</div>
				</nav>
			</div>
		</header>
	);
}
