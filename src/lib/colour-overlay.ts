export interface RgbColor {
	r: number;
	g: number;
	b: number;
}

export interface OverlayResult {
	r: number | "?";
	g: number | "?";
	b: number | "?";
	a: number | "?";
}

const UNKNOWN_RESULT: OverlayResult = { r: "?", g: "?", b: "?", a: "?" };

function average(values: number[]): number {
	if (values.length === 0) return 0;
	return values.reduce((acc, value) => acc + value, 0) / values.length;
}

function variance(values: number[]): number {
	if (values.length === 0) return 0;
	const mean = average(values);
	return (
		values.reduce((acc, value) => acc + (value - mean) ** 2, 0) /
		values.length
	);
}

function solveChannel(
	c11: number,
	c12: number,
	c21: number,
	c22: number,
): { value: number; alpha?: number } | null {
	if (c11 === c12 && c21 === c22 && c11 === c22) {
		return { value: c11 };
	}

	const denom = c12 - c11 - (c22 - c21);
	if (denom === 0) {
		return null;
	}

	const overlayValue = (c21 * c12 - c11 * c22) / denom;
	if (overlayValue < 0 || overlayValue > 255) {
		return null;
	}

	const alpha = (c12 - c11) / (overlayValue - c11);
	if (!Number.isFinite(alpha) || alpha < 0 || alpha > 1) {
		return null;
	}

	return { value: overlayValue, alpha };
}

export function calculateColourOverlay(
	c11: RgbColor,
	c12: RgbColor,
	c21: RgbColor,
	c22: RgbColor,
): OverlayResult {
	if (
		c11.r === c12.r &&
		c11.g === c12.g &&
		c11.b === c12.b &&
		c21.r === c22.r &&
		c21.g === c22.g &&
		c21.b === c22.b
	) {
		return { r: 0, g: 0, b: 0, a: 0 };
	}

	if (c12.r === c22.r && c12.g === c22.g && c12.b === c22.b) {
		return { r: c12.r, g: c12.g, b: c12.b, a: 100 };
	}

	if (c11.r === c21.r && c11.g === c21.g && c11.b === c21.b) {
		return UNKNOWN_RESULT;
	}

	const rSolved = solveChannel(c11.r, c12.r, c21.r, c22.r);
	const gSolved = solveChannel(c11.g, c12.g, c21.g, c22.g);
	const bSolved = solveChannel(c11.b, c12.b, c21.b, c22.b);

	if (!rSolved || !gSolved || !bSolved) {
		return UNKNOWN_RESULT;
	}

	const alphas = [rSolved.alpha, gSolved.alpha, bSolved.alpha].filter(
		(alpha): alpha is number => typeof alpha === "number" && alpha > 0,
	);

	if (variance(alphas) >= 0.5) {
		return UNKNOWN_RESULT;
	}

	return {
		r: Math.round(rSolved.value),
		g: Math.round(gSolved.value),
		b: Math.round(bSolved.value),
		a: Math.round(average(alphas) * 100),
	};
}

export function clampChannel(raw: string): number {
	const digits = raw.replace(/\D/g, "");
	if (digits.length === 0) return 0;
	const parsed = Number.parseInt(digits, 10);
	return Math.min(255, parsed);
}

export function rgbToHex({ r, g, b }: RgbColor): string {
	return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function hexToRgb(hex: string): RgbColor {
	const normalized = hex.replace("#", "");
	return {
		r: Number.parseInt(normalized.slice(0, 2), 16) || 0,
		g: Number.parseInt(normalized.slice(2, 4), 16) || 0,
		b: Number.parseInt(normalized.slice(4, 6), 16) || 0,
	};
}
