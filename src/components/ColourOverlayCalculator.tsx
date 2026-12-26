"use client";

import { useMemo, useState } from "react";

import {
	calculateColourOverlay,
	clampChannel,
	hexToRgb,
	type RgbColor,
	rgbToHex,
} from "@/lib/colour-overlay";

import styles from "./ColourOverlayCalculator.module.css";

interface ColorCardProps {
	label: string;
	color: RgbColor;
	onChange: (next: RgbColor) => void;
}

const EMPTY_COLOR: RgbColor = { r: 0, g: 0, b: 0 };

function ColorCard({ label, color, onChange }: ColorCardProps) {
	const [copied, setCopied] = useState(false);

	const handleChannelChange = (channel: keyof RgbColor, raw: string) => {
		onChange({ ...color, [channel]: clampChannel(raw) });
	};

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(
				`rgb(${color.r}, ${color.g}, ${color.b})`,
			);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1200);
		} catch {
			setCopied(false);
		}
	};

	const bg = `rgb(${color.r}, ${color.g}, ${color.b})`;

	return (
		<div className={styles.colorCard} aria-label={label}>
			<div
				className={styles.colorDisplay}
				style={{ backgroundColor: bg }}
			>
				<button
					type="button"
					className={styles.hoverButton}
					title="Clear colour"
					aria-label={`Clear ${label}`}
					onClick={() => onChange(EMPTY_COLOR)}
				>
					<svg
						viewBox="0 0 24 24"
						width="16"
						height="16"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<polyline points="3 6 5 6 21 6" />
						<path d="M19 6l-1 14H6L5 6" />
						<path d="M10 11v6M14 11v6M9 6V4h6v2" />
					</svg>
				</button>
				<label
					className={`${styles.hoverButton} ${styles.pickerButton}`}
					title="Pick a colour"
					aria-label={`Pick ${label}`}
				>
					<svg
						viewBox="0 0 24 24"
						width="16"
						height="16"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="M14 4l6 6-9 9-4 1 1-4z" />
						<path d="M12 6l6 6" />
					</svg>
					<input
						type="color"
						className={styles.srOnly}
						value={rgbToHex(color)}
						onChange={(event) =>
							onChange(hexToRgb(event.target.value))
						}
					/>
				</label>
				<button
					type="button"
					className={styles.hoverButton}
					title={copied ? "Copied!" : "Copy RGB code"}
					aria-label={`Copy ${label} RGB code`}
					onClick={handleCopy}
				>
					{copied ? (
						<svg
							viewBox="0 0 24 24"
							width="16"
							height="16"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.5"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<polyline points="20 6 9 17 4 12" />
						</svg>
					) : (
						<svg
							viewBox="0 0 24 24"
							width="16"
							height="16"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<rect x="9" y="9" width="11" height="11" rx="2" />
							<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
						</svg>
					)}
				</button>
			</div>
			<div className={styles.colorInput}>
				{(["r", "g", "b"] as const).map((channel) => (
					<input
						key={channel}
						type="text"
						inputMode="numeric"
						maxLength={3}
						aria-label={`${label} ${channel.toUpperCase()}`}
						placeholder="0"
						value={
							color[channel] === 0 ? "" : String(color[channel])
						}
						onChange={(event) =>
							handleChannelChange(channel, event.target.value)
						}
					/>
				))}
			</div>
		</div>
	);
}

function ArrowIcon() {
	return (
		<svg
			className={styles.arrow}
			viewBox="0 0 24 24"
			width="24"
			height="24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<line x1="4" y1="12" x2="20" y2="12" />
			<polyline points="14 6 20 12 14 18" />
		</svg>
	);
}

export function ColourOverlayCalculator() {
	const [c11, setC11] = useState<RgbColor>(EMPTY_COLOR);
	const [c12, setC12] = useState<RgbColor>(EMPTY_COLOR);
	const [c21, setC21] = useState<RgbColor>(EMPTY_COLOR);
	const [c22, setC22] = useState<RgbColor>(EMPTY_COLOR);

	const result = useMemo(
		() => calculateColourOverlay(c11, c12, c21, c22),
		[c11, c12, c21, c22],
	);

	return (
		<div className={styles.container}>
			<div className={styles.resultWrapper} aria-live="polite">
				<p>Calculated filter:</p>
				<p className={styles.resultValue}>
					rgba(
					<input
						type="text"
						readOnly
						aria-label="Overlay red"
						value={String(result.r)}
					/>
					,
					<input
						type="text"
						readOnly
						aria-label="Overlay green"
						value={String(result.g)}
					/>
					,
					<input
						type="text"
						readOnly
						aria-label="Overlay blue"
						value={String(result.b)}
					/>
					,
					<input
						type="text"
						readOnly
						aria-label="Overlay alpha percent"
						value={String(result.a)}
					/>
					%)
				</p>
			</div>

			<div className={styles.pairRow}>
				<ColorCard
					label="Set 1 background"
					color={c11}
					onChange={setC11}
				/>
				<ArrowIcon />
				<ColorCard
					label="Set 1 foreground"
					color={c12}
					onChange={setC12}
				/>
			</div>

			<div className={styles.pairRow}>
				<ColorCard
					label="Set 2 background"
					color={c21}
					onChange={setC21}
				/>
				<ArrowIcon />
				<ColorCard
					label="Set 2 foreground"
					color={c22}
					onChange={setC22}
				/>
			</div>
		</div>
	);
}
