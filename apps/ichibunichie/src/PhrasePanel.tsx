import { useEffect, useRef, useState } from "react";
import type { Phrase } from "./data/phrases";

const sizes = {
	small: [1, 1.2, 1.5, 2.4],
	large: [1.2, 1.6, 2.4, 3.2],
	wide: [1.4, 2.1, 3, 5],
};

function displayConfig(width: number) {
	if (width <= 640) return { fonts: sizes.small, limit: 6 };
	if (width <= 768) return { fonts: sizes.small, limit: 7 };
	if (width <= 1024) return { fonts: sizes.large, limit: 10 };
	return { fonts: sizes.wide, limit: 10 };
}

function shuffle(phrases: readonly Phrase[]): Phrase[] {
	const shuffled = [...phrases];
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}
	return shuffled;
}

type Rect = { left: number; top: number; width: number; height: number };
type Card = Rect & {
	key: number;
	phrase: Phrase;
	fontSize: string;
	textWidth: string;
	leaving?: boolean;
};

function overlaps(a: Rect, b: Rect): boolean {
	return (
		a.left <= b.left + b.width &&
		b.left <= a.left + a.width &&
		a.top <= b.top + b.height &&
		b.top <= a.top + a.height
	);
}

function textWidth(content: string): string {
	let units = 0;
	for (let i = 0; i < content.length; i++) {
		const code = content.charCodeAt(i);
		units += code >= 32 && code <= 126 ? 1 : 2;
	}
	return `${Math.min(Math.ceil(units / 2 + 1), 20)}em`;
}

type Props = {
	phrases: readonly Phrase[];
	initialPhrase?: Phrase;
	onSelect: (phrase: Phrase) => void;
};

export function PhrasePanel({ phrases, initialPhrase, onSelect }: Props) {
	const [cards, setCards] = useState<Card[]>([]);
	const panel = useRef<HTMLUListElement>(null);
	const measure = useRef<HTMLLIElement>(null);

	useEffect(() => {
		const board = panel.current;
		const ruler = measure.current;
		if (!board || !ruler || phrases.length === 0) return;

		const active: Card[] = [];
		let queue = shuffle(phrases.filter((phrase) => phrase !== initialPhrase));
		if (initialPhrase) queue.splice(5, 0, initialPhrase);
		let key = 0;
		let timer: number | undefined;

		function schedule() {
			window.clearTimeout(timer);
			if (document.hidden) return;
			const limit = Math.min(displayConfig(innerWidth).limit, phrases.length);
			timer = window.setTimeout(advance, active.length < limit ? 100 : 2500);
		}

		const advance = () => {
			const { fonts, limit } = displayConfig(innerWidth);
			const leaving =
				active.length >= Math.min(limit, phrases.length)
					? active[0]
					: undefined;
			const available = (phrase: Phrase) =>
				!active.some(
					(card) => card !== leaving && card.phrase.id === phrase.id,
				);
			let index = queue.findIndex(available);
			if (index < 0) {
				queue = shuffle(phrases);
				index = queue.findIndex(available);
			}
			const phrase = queue[index];
			const fontSize = `${fonts[Math.floor(Math.random() * fonts.length)]}rem`;
			const width = textWidth(phrase.content);
			ruler.textContent = phrase.content;
			ruler.dataset.font = phrase.font;
			ruler.style.fontSize = fontSize;
			ruler.style.width = width;
			const rect = {
				left: 0,
				top: 0,
				width: ruler.clientWidth,
				height: ruler.clientHeight,
			};

			for (let attempt = 0; attempt < 30; attempt++) {
				rect.left = Math.floor(
					Math.random() * Math.max(0, innerWidth - rect.width),
				);
				rect.top =
					scrollY +
					Math.floor(Math.random() * Math.max(0, innerHeight - rect.height));
				if (active.some((card) => card !== leaving && overlaps(card, rect)))
					continue;
				const card = {
					...rect,
					key: key++,
					phrase,
					fontSize,
					textWidth: width,
				};
				queue.splice(index, 1);
				if (leaving) active.shift();
				active.push(card);
				setCards((previous) => [
					...(leaving
						? previous.map((item) =>
								item === leaving ? { ...item, leaving: true } : item,
							)
						: previous),
					card,
				]);
				break;
			}
			schedule();
		};

		const scroll = () => {
			const bottom = scrollY + innerHeight;
			if (bottom >= board.clientHeight - 100)
				board.style.height = `${board.clientHeight + innerHeight}px`;
			const removed = new Set<Card>();
			for (let i = active.length - 1; i >= 0; i--) {
				const card = active[i];
				if (card.top >= bottom || card.top + card.height <= scrollY) {
					removed.add(card);
					active.splice(i, 1);
				}
			}
			if (removed.size) {
				setCards((previous) =>
					previous.map((card) =>
						removed.has(card) ? { ...card, leaving: true } : card,
					),
				);
				schedule();
			}
		};

		schedule();
		document.addEventListener("visibilitychange", schedule);
		window.addEventListener("scroll", scroll, { passive: true });
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", schedule);
			window.removeEventListener("scroll", scroll);
		};
	}, [initialPhrase, phrases]);

	return (
		<ul ref={panel} className="phrase-panel" aria-label="一文一覧">
			<li
				ref={measure}
				className="phrase-card phrase-measure"
				aria-hidden="true"
			/>
			{cards.map((card) => (
				<li
					key={card.key}
					className="phrase-placement"
					data-leaving={card.leaving}
					aria-hidden={card.leaving}
					style={{ left: card.left, top: card.top }}
					onAnimationEnd={
						card.leaving
							? () =>
									setCards((current) =>
										current.filter((item) => item.key !== card.key),
									)
							: undefined
					}
				>
					<button
						type="button"
						className="phrase-card"
						data-font={card.phrase.font}
						style={{ fontSize: card.fontSize, width: card.textWidth }}
						aria-haspopup="dialog"
						disabled={card.leaving}
						onClick={() => onSelect(card.phrase)}
					>
						{card.phrase.content}
					</button>
				</li>
			))}
		</ul>
	);
}
