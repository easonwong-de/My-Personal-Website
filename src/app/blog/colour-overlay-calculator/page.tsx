import type { Metadata } from "next";

import { ColourOverlayCalculator } from "@/components/ColourOverlayCalculator";
import { Header } from "@/components/Header";

import blogStyles from "@/app/blog/wireguard-on-openwrt/page.module.css";

export const metadata: Metadata = {
	title: "Colour Overlay Calculator",
	description:
		"This calculator determines the colour overlay applied over a background, resulting in a new colour.",
	keywords: ["overlay calculator", "filter calculator", "blend calculator"],
	openGraph: {
		title: "Colour Overlay Calculator by Eason Wong",
		description:
			"This calculator determines the colour overlay applied over a background, resulting in a new colour.",
		url: "https://yixinwang.de/blog/colour-overlay-calculator/",
	},
};

export default function ColourOverlayCalculatorPage() {
	return (
		<>
			<Header
				mode="subpage"
				currentTitle="Colour Overlay Calculator"
				currentHref="/blog/colour-overlay-calculator/"
			/>
			<main className={blogStyles.article}>
				<h1>Colour Overlay Calculator</h1>
				<p className={blogStyles.date}>12.10.2024</p>
				<p>
					This calculator determines the colour overlay applied over a
					background, resulting in a new colour. The background colour
					represents the base, while the foreground colour represents
					the desired resulting colour. The calculator analyses the
					contrast and blending between the colours to determine the
					appropriate filter colour for achieving the desired combined
					result.
				</p>
				<p>
					Please enter two sets of background and foreground colours
					to begin.
				</p>
				<ColourOverlayCalculator />
			</main>
		</>
	);
}
