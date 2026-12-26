import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const geistSans = Geist({
	subsets: ["latin"],
	variable: "--font-geist-sans",
	display: "swap",
});

const geistMono = Geist_Mono({
	subsets: ["latin"],
	variable: "--font-geist-mono",
	display: "swap",
});

const SITE_URL = "https://yixinwang.de";
const SITE_TITLE = "Yixin Wang / Eason Wong";
const SITE_DESCRIPTION = "This is Eason’s personal website.";

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: { default: SITE_TITLE, template: `%s | ${SITE_TITLE}` },
	description: SITE_DESCRIPTION,
	keywords: [
		"Yixin Wang",
		"Eason Wong",
		"portfolio",
		"personal website",
		"Automotive Engineering",
		"Fahrzeugtechnik",
	],
	authors: [{ name: "Yixin Wang (Eason Wong)", url: SITE_URL }],
	openGraph: {
		type: "website",
		url: SITE_URL,
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		siteName: SITE_TITLE,
		images: [{ url: "/favicon.svg", alt: SITE_TITLE }],
	},
	twitter: {
		card: "summary",
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		images: ["/favicon.svg"],
	},
	icons: { icon: { url: "/favicon.svg", type: "image/svg+xml" } },
};

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	themeColor: [
		{ media: "(prefers-color-scheme: dark)", color: "#000000" },
		{ media: "(prefers-color-scheme: light)", color: "#ffffff" },
	],
};

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html
			lang="en"
			className={`${geistSans.variable} ${geistMono.variable}`}
		>
			<body>{children}</body>
		</html>
	);
}
