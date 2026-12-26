import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
	const baseUrl = "https://yixinwang.de";
	const lastModified = new Date("2026-12-25");

	return [
		{
			url: `${baseUrl}/`,
			lastModified,
			changeFrequency: "monthly",
			priority: 1,
		},
		{
			url: `${baseUrl}/blog/colour-overlay-calculator/`,
			lastModified,
			changeFrequency: "yearly",
			priority: 0.7,
		},
		{
			url: `${baseUrl}/blog/wireguard-on-openwrt/`,
			lastModified,
			changeFrequency: "yearly",
			priority: 0.7,
		},
	];
}
