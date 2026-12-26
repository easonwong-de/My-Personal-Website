export interface NavItem {
	label: string;
	href: string;
}

export interface ProjectItem {
	title: string;
	description: string;
	href: string;
	secondaryLink?: { label: string; href: string };
}

export interface LinkItem {
	title: string;
	description: string;
	href: string;
	external?: boolean;
}

export interface ContactItem {
	label: string;
	display: string;
	href: string;
	external?: boolean;
}

export const HOME_NAV_ITEMS: readonly NavItem[] = [
	{ label: "About me", href: "#about-me" },
	{ label: "Projects", href: "#projects" },
	{ label: "Links", href: "#links" },
	{ label: "Contact & CV", href: "#contact-infos" },
];

export const PROJECTS: readonly ProjectItem[] = [
	{
		title: "Adaptive Tab Bar Colour",
		description:
			"Changes the colour of Firefox theme to match the website’s appearance.",
		href: "https://github.com/atbc-org/Adaptive-Tab-Bar-Colour",
		secondaryLink: {
			label: "AMO",
			href: "https://addons.mozilla.org/en-US/firefox/addon/adaptive-tab-bar-colour/",
		},
	},
	{
		title: "Firefox CSS Theme",
		description:
			"Install, manage, and build Firefox CSS themes with CLI & MCP.",
		href: "https://github.com/easonwong-de/Firefox-CSS-Theme",
		secondaryLink: {
			label: "npm",
			href: "https://www.npmjs.com/package/firefox-css-theme",
		},
	},
	{
		title: "Wirt",
		description:
			"Run Chrome and Firefox extensions directly in Safari on macOS.",
		href: "https://github.com/easonwong-de/Wirt",
	},
	{
		title: "Geist GPT",
		description: "A font that suggests what comes next as you type.",
		href: "https://github.com/easonwong-de/Geist-GPT",
		secondaryLink: {
			label: "Live",
			href: "https://easonwong.de/geist-gpt",
		},
	},
	{
		title: "Tab Preview On Hover",
		description:
			"Adds on-hover tab preview to Firefox (requires CSS theme).",
		href: "https://github.com/easonwong-de/Tab-Preview-On-Hover",
		secondaryLink: {
			label: "AMO",
			href: "https://addons.mozilla.org/en-US/firefox/addon/tab-preview-on-hover/",
		},
	},
];

export const OTHER_LINKS: readonly LinkItem[] = [
	{
		title: "Colour Overlay Calculator",
		description:
			"This calculator determines the colour overlay applied over a background, resulting in a new colour.",
		href: "/blog/colour-overlay-calculator/",
	},
	{
		title: "I Was on the Mozilla Add-Ons Community Blog!",
		description:
			"One of my browser add-ons, Adaptive Tab Bar Colour, was featured in their “Developer Spotlight” series.",
		href: "https://blog.mozilla.org/addons/2024/12/13/developer-spotlight-adaptive-tab-bar-color/",
		external: true,
	},
	{
		title: "WireGuard SSID Setup on OpenWrt",
		description:
			"How to set up a separate Wi-Fi on OpenWrt to route traffic through WireGuard, while other networks stay on the ISP.",
		href: "/blog/wireguard-on-openwrt/",
	},
	{
		title: "Firefox Simple One Line",
		description: "A simple one-line Firefox CSS theme, targeting Nova UI.",
		href: "https://github.com/easonwong-de/Firefox-Simple-One-Line",
		external: true,
	},
	{
		title: "RIME Eason Quick5",
		description:
			"A RIME configuration for typing Quick5 (速成) efficiently.",
		href: "https://github.com/easonwong-de/RIME-Eason-Quick5",
		external: true,
	},
	{
		title: "Userstyle & Userscript Toolkit",
		description:
			"A collection of custom userstyles and userscripts to enhance web browsing experiences.",
		href: "https://github.com/easonwong-de/Userstyle-Userscript-Toolkit",
		external: true,
	},
	{
		title: "Homebrew Tap",
		description: "My Homebrew tap.",
		href: "https://github.com/easonwong-de/homebrew-tap",
		external: true,
	},
];

export const CONTACTS: readonly ContactItem[] = [
	{
		label: "X",
		display: "@easonwong_de",
		href: "https://x.com/easonwong_de",
		external: true,
	},
	{
		label: "GitHub",
		display: "@easonwong-de",
		href: "https://github.com/easonwong-de/",
		external: true,
	},
	{
		label: "LinkedIn",
		display: "Yixin (Eason) Wang",
		href: "https://www.linkedin.com/in/eason-wang-yixin/",
		external: true,
	},
	{
		label: "Instagram",
		display: "@easonwong.de",
		href: "https://www.instagram.com/easonwong.de/",
		external: true,
	},
	{
		label: "Email",
		display: "me@yixinwang.de",
		href: "mailto:me@yixinwang.de",
	},
	{ label: "CV", display: "Download", href: "/downloads/cv-yixin-wang.pdf" },
];
