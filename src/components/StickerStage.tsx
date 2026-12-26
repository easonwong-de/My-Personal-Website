"use client";

import {
	type LayoutCursor,
	layoutNextLine,
	type PreparedTextWithSegments,
	prepareWithSegments,
} from "@chenglou/pretext";
import {
	createContext,
	type CSSProperties,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";

import styles from "./StickerStage.module.css";

interface Point {
	x: number;
	y: number;
}

interface Interval {
	left: number;
	right: number;
}

interface SpanMeta {
	start: number;
	end: number;
	tag: "a" | "span";
	className: string;
	href?: string;
	target?: string;
	rel?: string;
	marginLeft?: number;
}

interface StickerMask {
	size: number;
	rows: (Interval | null)[];
}

interface StickerRecord {
	id: string;
	centreX: number;
	centreY: number;
	size: number;
	angleRad: number;
	padding: number;
	mask: StickerMask | null;
	minX: number;
	maxX: number;
	minY: number;
	maxY: number;
}

interface BlockEntry {
	el: HTMLElement;
	text: string;
	spans: SpanMeta[];
	originalNodes: ChildNode[];
	originalHeight: string;
	originalMinHeight: string;
	baseRect: { left: number; top: number; width: number; height: number };
	font: string;
	lineHeight: number;
	justify: boolean;
	prepared: PreparedTextWithSegments;
	active: boolean;
}

interface StickerContextValue {
	registerSticker: (record: StickerRecord) => void;
	unregisterSticker: (id: string) => void;
}

const StickerContext = createContext<StickerContextValue | null>(null);

const MIN_SLOT_WIDTH = 80;
const DEFAULT_MASK_SIZE = 96;
const ALPHA_THRESHOLD = 24;

function getFontString(style: CSSStyleDeclaration): string {
	return `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
}

function getBlockTypography(el: HTMLElement): {
	font: string;
	lineHeight: number;
} {
	const style = getComputedStyle(el);
	let bestEl: HTMLElement = el;
	let bestSize = Number.parseFloat(style.fontSize) || 16;

	for (const anchor of Array.from(el.querySelectorAll<HTMLElement>("a"))) {
		const aStyle = getComputedStyle(anchor);
		const aSize = Number.parseFloat(aStyle.fontSize) || 0;
		if (aSize > bestSize) {
			bestSize = aSize;
			bestEl = anchor;
		}
	}

	const bestStyle = getComputedStyle(bestEl);
	const parsedLH = Number.parseFloat(bestStyle.lineHeight);
	const lineHeight =
		Number.isFinite(parsedLH) && parsedLH > 0 ? parsedLH : bestSize * 1.25;

	return { font: getFontString(bestStyle), lineHeight };
}

function computePolygonBounds(
	centreX: number,
	centreY: number,
	size: number,
	angleRad: number,
	padding: number,
): { minX: number; maxX: number; minY: number; maxY: number } {
	const half = size / 2 + padding;
	const cos = Math.abs(Math.cos(angleRad));
	const sin = Math.abs(Math.sin(angleRad));
	const extX = half * (cos + sin);
	const extY = half * (cos + sin);
	return {
		minX: centreX - extX,
		maxX: centreX + extX,
		minY: centreY - extY,
		maxY: centreY + extY,
	};
}

function extractStickerMask(
	img: HTMLImageElement,
	angleRad: number,
	padding: number,
	displaySize: number,
): StickerMask | null {
	try {
		const scale = DEFAULT_MASK_SIZE / Math.max(displaySize, 1);
		const padPx = Math.ceil(padding * scale);
		const canvasSize = Math.ceil(DEFAULT_MASK_SIZE * 1.5 + padPx * 2);
		const canvas = document.createElement("canvas");
		canvas.width = canvasSize;
		canvas.height = canvasSize;
		const ctx = canvas.getContext("2d", { willReadFrequently: true });
		if (!ctx) {
			return null;
		}
		ctx.translate(canvasSize / 2, canvasSize / 2);
		ctx.rotate(angleRad);
		ctx.drawImage(
			img,
			-DEFAULT_MASK_SIZE / 2,
			-DEFAULT_MASK_SIZE / 2,
			DEFAULT_MASK_SIZE,
			DEFAULT_MASK_SIZE,
		);
		const data = ctx.getImageData(0, 0, canvasSize, canvasSize).data;

		const rawRows: (Interval | null)[] = [];
		for (let y = 0; y < canvasSize; y++) {
			let left = -1;
			let right = -1;
			for (let x = 0; x < canvasSize; x++) {
				const alpha = data[(y * canvasSize + x) * 4 + 3] ?? 0;
				if (alpha >= ALPHA_THRESHOLD) {
					if (left === -1) {
						left = x;
					}
					right = x;
				}
			}
			rawRows.push(left === -1 ? null : { left, right });
		}

		const padded: (Interval | null)[] = [];
		for (let y = 0; y < canvasSize; y++) {
			let minL = Infinity;
			let maxR = -Infinity;
			const yStart = Math.max(0, y - padPx);
			const yEnd = Math.min(canvasSize - 1, y + padPx);
			for (let yy = yStart; yy <= yEnd; yy++) {
				const row = rawRows[yy];
				if (!row) {
					continue;
				}
				if (row.left - padPx < minL) minL = row.left - padPx;
				if (row.right + padPx > maxR) maxR = row.right + padPx;
			}
			padded.push(
				Number.isFinite(minL) ? { left: minL, right: maxR } : null,
			);
		}

		return { size: canvasSize, rows: padded };
	} catch {
		return null;
	}
}

function getStickerBandInterval(
	sticker: StickerRecord,
	bandTop: number,
	bandBottom: number,
): Interval | null {
	if (sticker.mask) {
		const { size: maskSize, rows } = sticker.mask;
		const worldSpan = sticker.size * 1.5 + sticker.padding * 2;
		const scale = maskSize / worldSpan;
		const originX = sticker.centreX - worldSpan / 2;
		const originY = sticker.centreY - worldSpan / 2;

		const yStart = Math.max(0, Math.floor((bandTop - originY) * scale));
		const yEnd = Math.min(
			maskSize - 1,
			Math.ceil((bandBottom - originY) * scale),
		);
		if (yEnd < 0 || yStart >= maskSize) {
			return null;
		}
		let minL = Infinity;
		let maxR = -Infinity;
		for (let y = yStart; y <= yEnd; y++) {
			const row = rows[y];
			if (!row) {
				continue;
			}
			const wl = originX + row.left / scale;
			const wr = originX + row.right / scale;
			if (wl < minL) minL = wl;
			if (wr > maxR) maxR = wr;
		}
		if (!Number.isFinite(minL) || !Number.isFinite(maxR)) {
			return null;
		}
		return { left: minL, right: maxR };
	}

	if (bandBottom < sticker.minY || bandTop > sticker.maxY) {
		return null;
	}
	const half = sticker.size / 2 + sticker.padding;
	const cos = Math.cos(sticker.angleRad);
	const sin = Math.sin(sticker.angleRad);
	const corners: Point[] = [
		{ x: -half, y: -half },
		{ x: half, y: -half },
		{ x: half, y: half },
		{ x: -half, y: half },
	].map((p) => ({
		x: sticker.centreX + p.x * cos - p.y * sin,
		y: sticker.centreY + p.x * sin + p.y * cos,
	}));

	let minX = Infinity;
	let maxX = -Infinity;
	for (const c of corners) {
		if (c.y >= bandTop && c.y <= bandBottom) {
			if (c.x < minX) minX = c.x;
			if (c.x > maxX) maxX = c.x;
		}
	}
	const sampleYs = [bandTop, bandBottom];
	for (let i = 0; i < corners.length; i++) {
		const a = corners[i];
		const b = corners[(i + 1) % corners.length];
		if (!a || !b) {
			continue;
		}
		for (const y of sampleYs) {
			if ((a.y <= y && b.y >= y) || (b.y <= y && a.y >= y)) {
				const dy = b.y - a.y;
				if (Math.abs(dy) < 1e-6) {
					continue;
				}
				const x = a.x + ((y - a.y) / dy) * (b.x - a.x);
				if (x < minX) minX = x;
				if (x > maxX) maxX = x;
			}
		}
	}
	return Number.isFinite(minX) ? { left: minX, right: maxX } : null;
}

function carveSlots(blockWidth: number, blocked: Interval[]): Interval[] {
	if (blocked.length === 0) {
		return [{ left: 0, right: blockWidth }];
	}
	const sorted = [...blocked]
		.filter((b) => b.right > 0 && b.left < blockWidth)
		.sort((a, b) => a.left - b.left);
	if (sorted.length === 0) {
		return [{ left: 0, right: blockWidth }];
	}

	const merged: Interval[] = [];
	for (const interval of sorted) {
		const prev = merged[merged.length - 1];
		if (!prev || interval.left > prev.right) {
			merged.push({ ...interval });
		} else if (interval.right > prev.right) {
			prev.right = interval.right;
		}
	}

	const slots: Interval[] = [];
	let cursor = 0;
	for (const gap of merged) {
		const left = Math.max(0, gap.left);
		if (left - cursor >= MIN_SLOT_WIDTH) {
			slots.push({ left: cursor, right: Math.min(blockWidth, left) });
		}
		cursor = Math.max(cursor, gap.right);
	}
	if (blockWidth - cursor >= MIN_SLOT_WIDTH) {
		slots.push({ left: Math.max(0, cursor), right: blockWidth });
	}
	return slots;
}

function collectSpans(el: HTMLElement): { text: string; spans: SpanMeta[] } {
	let text = "";
	const spans: SpanMeta[] = [];
	const style = getComputedStyle(el);
	const flexGap = Number.parseFloat(style.columnGap || style.gap || "0");
	const gapPx = Number.isFinite(flexGap) && flexGap > 0 ? flexGap : 0;
	let prevWasAnchor = false;

	const walk = (node: Node) => {
		if (node.nodeType === Node.TEXT_NODE) {
			const content = node.textContent ?? "";
			text += content;
			if (content.trim().length > 0) {
				prevWasAnchor = false;
			}
			return;
		}
		if (node.nodeType !== Node.ELEMENT_NODE) {
			return;
		}
		const elem = node as HTMLElement;
		if (elem.tagName === "A") {
			const anchor = elem as HTMLAnchorElement;
			const marginLeft = prevWasAnchor && gapPx > 0 ? gapPx : undefined;
			if (prevWasAnchor) {
				text += " ";
			}
			const start = text.length;
			text += anchor.textContent ?? "";
			const end = text.length;
			if (end > start) {
				spans.push({
					start,
					end,
					tag: "a",
					className: anchor.className,
					href: anchor.getAttribute("href") ?? undefined,
					target: anchor.getAttribute("target") ?? undefined,
					rel: anchor.getAttribute("rel") ?? undefined,
					marginLeft,
				});
			}
			prevWasAnchor = true;
			return;
		}
		for (const child of Array.from(elem.childNodes)) {
			walk(child);
		}
	};

	if (el.tagName === "A") {
		const anchor = el as HTMLAnchorElement;
		const content = anchor.textContent ?? "";
		return {
			text: content,
			spans: [
				{
					start: 0,
					end: content.length,
					tag: "a",
					className: anchor.className,
					href: anchor.getAttribute("href") ?? undefined,
					target: anchor.getAttribute("target") ?? undefined,
					rel: anchor.getAttribute("rel") ?? undefined,
				},
			],
		};
	}

	for (const child of Array.from(el.childNodes)) {
		walk(child);
	}
	return { text, spans };
}

function renderSlicedLine(
	container: HTMLElement,
	lineText: string,
	charOffset: number,
	spans: SpanMeta[],
) {
	if (spans.length === 0) {
		container.textContent = lineText;
		return;
	}
	const lineStart = charOffset;
	const lineEnd = charOffset + lineText.length;
	let pos = lineStart;

	for (const span of spans) {
		if (span.end <= pos || span.start >= lineEnd) {
			continue;
		}
		if (span.start > pos && span.marginLeft === undefined) {
			container.appendChild(
				document.createTextNode(
					lineText.slice(pos - lineStart, span.start - lineStart),
				),
			);
		}
		const segStart = Math.max(pos, span.start);
		const segEnd = Math.min(lineEnd, span.end);
		if (segEnd > segStart) {
			const link = document.createElement("a");
			if (span.className) link.className = span.className;
			if (span.href !== undefined) link.setAttribute("href", span.href);
			if (span.target !== undefined)
				link.setAttribute("target", span.target);
			if (span.rel !== undefined) link.setAttribute("rel", span.rel);
			if (
				span.marginLeft !== undefined &&
				segStart === span.start &&
				segStart > lineStart
			) {
				link.style.marginLeft = `${span.marginLeft}px`;
			}
			link.textContent = lineText.slice(
				segStart - lineStart,
				segEnd - lineStart,
			);
			container.appendChild(link);
			pos = segEnd;
		}
	}

	if (pos < lineEnd) {
		container.appendChild(
			document.createTextNode(lineText.slice(pos - lineStart)),
		);
	}
}

function restoreBlock(entry: BlockEntry) {
	if (!entry.active) {
		return;
	}
	entry.el.replaceChildren(...entry.originalNodes);
	entry.el.classList.remove(styles.pretextHost ?? "");
	entry.el.style.height = entry.originalHeight;
	entry.el.style.minHeight = entry.originalMinHeight;
	entry.active = false;
}

function layoutBlock(
	entry: BlockEntry,
	stickers: StickerRecord[],
	liveLeft: number,
	liveTop: number,
) {
	const { el, text, spans, baseRect, lineHeight, prepared, justify } = entry;
	const lines: {
		text: string;
		left: number;
		width: number;
		top: number;
		fillRatio: number;
		charOffset: number;
	}[] = [];

	let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 };
	let searchFrom = 0;
	let row = 0;
	const maxRows = 40;

	while (row < maxRows) {
		const bandTop = row * lineHeight;
		const bandBottom = bandTop + lineHeight;
		const absTop = liveTop + bandTop;
		const absBottom = liveTop + bandBottom;

		const blocked: Interval[] = [];
		for (const sticker of stickers) {
			const interval = getStickerBandInterval(sticker, absTop, absBottom);
			if (interval) {
				blocked.push({
					left: interval.left - liveLeft,
					right: interval.right - liveLeft,
				});
			}
		}

		const slots = carveSlots(baseRect.width, blocked);
		if (slots.length === 0) {
			row += 1;
			continue;
		}

		let exhausted = false;
		for (const slot of slots) {
			const slotWidth = slot.right - slot.left;
			const safeWidth = Math.max(0, slotWidth - 2);
			const line = layoutNextLine(prepared, safeWidth, cursor);
			if (line === null) {
				exhausted = true;
				break;
			}
			const trimmed = line.text.trimStart();
			const idx = text.indexOf(trimmed, searchFrom);
			const charOffset = idx >= 0 ? idx : searchFrom;
			searchFrom = charOffset + trimmed.length;
			lines.push({
				text: line.text,
				left: slot.left,
				width: slotWidth,
				top: bandTop,
				fillRatio: safeWidth > 0 ? line.width / safeWidth : 0,
				charOffset,
			});
			cursor = line.end;
		}

		if (exhausted) {
			break;
		}
		row += 1;
	}

	const frag = document.createDocumentFragment();
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (!line) {
			continue;
		}
		const span = document.createElement("span");
		span.className =
			spans.length > 0
				? `${styles.pretextLine ?? ""} ${styles.pretextLinkLine ?? ""}`
				: (styles.pretextLine ?? "");
		span.style.left = `${line.left}px`;
		span.style.top = `${line.top}px`;
		span.style.lineHeight = `${lineHeight}px`;
		const isLast = i === lines.length - 1;
		if (justify && !isLast && line.fillRatio >= 0.55) {
			span.style.width = `${line.width}px`;
			span.style.textAlign = "justify";
			span.style.textAlignLast = "justify";
		}
		renderSlicedLine(span, line.text, line.charOffset, spans);
		frag.appendChild(span);
	}

	const totalHeight =
		lines.length > 0
			? Math.max(
					baseRect.height,
					(lines[lines.length - 1]?.top ?? 0) + lineHeight,
				)
			: baseRect.height;

	el.replaceChildren(frag);
	el.classList.add(styles.pretextHost ?? "");
	el.style.minHeight = `${totalHeight}px`;
	entry.active = true;
}

export function StickerStage({ children }: { children: ReactNode }) {
	const stageRef = useRef<HTMLDivElement | null>(null);
	const stickersRef = useRef<Map<string, StickerRecord>>(new Map());
	const blocksRef = useRef<BlockEntry[]>([]);

	const measureBlocks = useCallback((main: HTMLElement) => {
		for (const entry of blocksRef.current) {
			restoreBlock(entry);
		}
		const mainRect = main.getBoundingClientRect();
		const nodes = main.querySelectorAll<HTMLElement>(
			"[data-sticker-avoid]",
		);
		const entries: BlockEntry[] = [];

		for (const el of nodes) {
			const rect = el.getBoundingClientRect();
			if (rect.width === 0 || rect.height === 0) {
				continue;
			}
			const style = getComputedStyle(el);
			const { font, lineHeight } = getBlockTypography(el);
			const { text, spans } = collectSpans(el);

			entries.push({
				el,
				text,
				spans,
				originalNodes: Array.from(el.childNodes),
				originalHeight: el.style.height,
				originalMinHeight: el.style.minHeight,
				baseRect: {
					left: rect.left - mainRect.left,
					top: rect.top - mainRect.top,
					width: rect.width,
					height: rect.height,
				},
				font,
				lineHeight,
				justify: style.textAlign === "justify",
				prepared: prepareWithSegments(text, font),
				active: false,
			});
		}

		blocksRef.current = entries;
	}, []);

	const reflow = useCallback(() => {
		const main = stageRef.current?.closest("main");
		if (!main) {
			return;
		}
		const mainRect = main.getBoundingClientRect();
		const stickers = Array.from(stickersRef.current.values());
		for (const entry of blocksRef.current) {
			const liveRect = entry.el.getBoundingClientRect();
			const liveLeft = liveRect.left - mainRect.left;
			const liveTop = liveRect.top - mainRect.top;
			const { baseRect } = entry;
			const maxBlockHeight = Math.max(baseRect.height, liveRect.height);
			const overlapping = stickers.filter(
				(s) =>
					s.maxX > liveLeft &&
					s.minX < liveLeft + baseRect.width &&
					s.maxY > liveTop &&
					s.minY < liveTop + maxBlockHeight + entry.lineHeight * 4,
			);
			layoutBlock(entry, overlapping, liveLeft, liveTop);
		}
	}, []);

	const registerSticker = useCallback(
		(record: StickerRecord) => {
			stickersRef.current.set(record.id, record);
			reflow();
		},
		[reflow],
	);

	const unregisterSticker = useCallback(
		(id: string) => {
			stickersRef.current.delete(id);
			reflow();
		},
		[reflow],
	);

	useLayoutEffect(() => {
		const main = stageRef.current?.closest("main");
		if (!main) {
			return;
		}
		measureBlocks(main);
		reflow();
	}, [measureBlocks, reflow]);

	useEffect(() => {
		const main = stageRef.current?.closest("main");
		if (!main) {
			return;
		}
		let cancelled = false;
		const handleResize = () => {
			measureBlocks(main);
			reflow();
		};
		window.addEventListener("resize", handleResize);
		void document.fonts.ready.then(() => {
			if (!cancelled) {
				measureBlocks(main);
				reflow();
			}
		});
		return () => {
			cancelled = true;
			window.removeEventListener("resize", handleResize);
			for (const entry of blocksRef.current) {
				restoreBlock(entry);
			}
		};
	}, [measureBlocks, reflow]);

	return (
		<StickerContext.Provider value={{ registerSticker, unregisterSticker }}>
			<div ref={stageRef} data-sticker-stage="">
				{children}
			</div>
		</StickerContext.Provider>
	);
}

export interface StickerProps {
	id: string;
	src: string;
	alt: string;
	size?: string;
	tilt?: number;
	padding?: number;
	anchorSelector?: string;
}

export function Sticker({
	id,
	src,
	alt,
	size = "clamp(5.5rem, 9vw, 8.5rem)",
	tilt = -12,
	padding = 6,
	anchorSelector = "[data-about-text]",
}: StickerProps) {
	const ctx = useContext(StickerContext);
	const imgRef = useRef<HTMLImageElement | null>(null);
	const dragOffsetRef = useRef<Point | null>(null);
	const maskCacheRef = useRef<Map<string, StickerMask | null>>(new Map());
	const [pos, setPos] = useState<Point | null>(null);
	const [dragging, setDragging] = useState(false);
	const [hovered, setHovered] = useState(false);

	const activeAngleDeg = hovered || dragging ? tilt + 4 : tilt;
	const activeAngleRad = (activeAngleDeg * Math.PI) / 180;

	const clampPosition = useCallback((x: number, y: number): Point => {
		const img = imgRef.current;
		const main = img?.closest("main");
		if (!img || !main) {
			return { x, y };
		}
		const w = img.offsetWidth;
		const h = img.offsetHeight;
		const maxX = Math.max(0, main.clientWidth - w);
		const maxY = Math.max(0, main.scrollHeight - h);
		return {
			x: Math.min(Math.max(0, x), maxX),
			y: Math.min(Math.max(0, y), maxY),
		};
	}, []);

	const pushRecord = useCallback(
		(nextPos: Point, angleRad: number) => {
			const img = imgRef.current;
			if (!img || !ctx) {
				return;
			}
			const w = img.offsetWidth;
			const centreX = nextPos.x + w / 2;
			const centreY = nextPos.y + w / 2;
			const cacheKey = `${w}:${Math.round(angleRad * 100)}`;
			let mask = maskCacheRef.current.get(cacheKey);
			if (mask === undefined && img.complete && img.naturalWidth > 0) {
				mask = extractStickerMask(img, angleRad, padding, w);
				maskCacheRef.current.set(cacheKey, mask);
			}
			const bounds = computePolygonBounds(
				centreX,
				centreY,
				w,
				angleRad,
				padding,
			);
			ctx.registerSticker({
				id,
				centreX,
				centreY,
				size: w,
				angleRad,
				padding,
				mask: mask ?? null,
				...bounds,
			});
		},
		[ctx, id, padding],
	);

	useLayoutEffect(() => {
		const img = imgRef.current;
		const main = img?.closest("main");
		if (!img || !main) {
			return;
		}
		const anchor = main.querySelector<HTMLElement>(anchorSelector);
		const mainRect = main.getBoundingClientRect();
		const w = img.offsetWidth;

		if (window.matchMedia("(max-width: 576px)").matches) {
			const initialX = main.clientWidth - w - 16;
			const initialY = anchor
				? anchor.getBoundingClientRect().top - mainRect.top - w * 0.45
				: 16;
			setPos(clampPosition(initialX, initialY));
		} else if (anchor) {
			const rect = anchor.getBoundingClientRect();
			const initialX = (rect.left - mainRect.left) * (2 / 3) - w / 2;
			const initialY = rect.top - mainRect.top - w * 0.4;
			setPos(clampPosition(initialX, initialY));
		} else {
			setPos(clampPosition(main.clientWidth * 0.5, 120));
		}

		return () => {
			ctx?.unregisterSticker(id);
		};
	}, [anchorSelector, clampPosition, ctx, id]);

	useLayoutEffect(() => {
		if (pos) {
			pushRecord(pos, activeAngleRad);
		}
	}, [pos, activeAngleRad, pushRecord]);

	useEffect(() => {
		const handleResize = () => {
			maskCacheRef.current.clear();
			setPos((prev) => (prev ? clampPosition(prev.x, prev.y) : prev));
		};
		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, [clampPosition]);

	const handleLoad = () => {
		maskCacheRef.current.clear();
		if (pos) {
			pushRecord(pos, activeAngleRad);
		}
	};

	const handlePointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
		const img = imgRef.current;
		const main = img?.closest("main");
		if (!img || !main || !pos) {
			return;
		}
		const mainRect = main.getBoundingClientRect();
		dragOffsetRef.current = {
			x: e.clientX - mainRect.left - pos.x,
			y: e.clientY - mainRect.top - pos.y,
		};
		img.setPointerCapture(e.pointerId);
		setDragging(true);
	};

	const handlePointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
		const img = imgRef.current;
		const main = img?.closest("main");
		const offset = dragOffsetRef.current;
		if (!img || !main || !offset) {
			return;
		}
		const mainRect = main.getBoundingClientRect();
		setPos(
			clampPosition(
				e.clientX - mainRect.left - offset.x,
				e.clientY - mainRect.top - offset.y,
			),
		);
	};

	const handlePointerUp = (e: React.PointerEvent<HTMLImageElement>) => {
		const img = imgRef.current;
		if (img && img.hasPointerCapture(e.pointerId)) {
			img.releasePointerCapture(e.pointerId);
		}
		dragOffsetRef.current = null;
		setDragging(false);
	};

	const inlineStyle: CSSProperties = pos
		? {
				width: size,
				height: size,
				left: `${pos.x}px`,
				top: `${pos.y}px`,
				transform: dragging
					? `rotate(${activeAngleDeg}deg) scale(1.08)`
					: hovered
						? `rotate(${activeAngleDeg}deg) scale(1.04)`
						: `rotate(${activeAngleDeg}deg)`,
			}
		: {
				width: size,
				height: size,
				transform: `rotate(${tilt}deg)`,
				visibility: "hidden",
			};

	return (
		<img
			ref={imgRef}
			className={`${styles.sticker} ${dragging ? styles.dragging : ""}`}
			src={src}
			alt={alt}
			draggable={false}
			style={inlineStyle}
			onLoad={handleLoad}
			onPointerEnter={() => setHovered(true)}
			onPointerLeave={() => setHovered(false)}
			onPointerDown={handlePointerDown}
			onPointerMove={handlePointerMove}
			onPointerUp={handlePointerUp}
			onPointerCancel={handlePointerUp}
		/>
	);
}
