import { useEffect, useRef, useState } from "react";
import type { Phrase } from "./data/phrases";
import { PhrasePanel } from "./PhrasePanel";

const siteUrl = "https://ichibunichie.com";
const tweetUrl = "https://twitter.com/intent/tweet?";
const hashtag = "本と出会おう";
const detailFadeMs = 200;

function twitterLink(phrase?: Phrase): string {
	if (!phrase) {
		return `${tweetUrl}url=${siteUrl}&text=${encodeURIComponent(`ひとことから広がるあなたの世界 #${hashtag}`)}`;
	}
	const url = `${siteUrl}?id=${encodeURIComponent(phrase.id)}`;
	return `${tweetUrl}hashtags=${encodeURIComponent(hashtag)}&text=${encodeURIComponent(phrase.content)}&url=${encodeURIComponent(url)}`;
}

function PhraseDetail({
	phrase,
	onClose,
}: {
	phrase: Phrase;
	onClose: () => void;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	const [closing, setClosing] = useState(false);
	useEffect(() => {
		dialog.current?.showModal();
		dialog.current?.focus({ preventScroll: true });
	}, []);
	useEffect(() => {
		if (!closing) return;
		const delay = matchMedia("(prefers-reduced-motion: reduce)").matches
			? 0
			: detailFadeMs;
		const timer = window.setTimeout(() => dialog.current?.close(), delay);
		return () => window.clearTimeout(timer);
	}, [closing]);

	const { book } = phrase;
	const links = [
		{ label: "シェア", icon: "twitter", href: twitterLink(phrase) },
		{ label: "Amazon", icon: "amazon", href: book.amazonUrl },
		{ label: "楽天", icon: "rakuten", href: book.rakutenUrl },
	];

	return (
		// biome-ignore lint/a11y/useKeyWithClickEvents: The backdrop dismisses the dialog; Escape already calls onCancel.
		<dialog
			ref={dialog}
			aria-label={book.title}
			className="detail-overlay"
			data-closing={closing || undefined}
			data-font={phrase.font}
			onClose={onClose}
			onCancel={(event) => {
				event.preventDefault();
				setClosing(true);
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget) setClosing(true);
			}}
			style={{ animationDuration: `${detailFadeMs}ms` }}
		>
			<article className="detail">
				<button
					type="button"
					aria-label="詳細を閉じる"
					className="detail-close"
					onClick={() => setClosing(true)}
				>
					<span aria-hidden="true">×</span>
				</button>
				<div className="detail-row">
					<div className="detail-cover">
						{book.imageUrl && (
							<img src={book.imageUrl} alt="" referrerPolicy="no-referrer" />
						)}
					</div>
					<div className="detail-copy">
						<div className="detail-text">
							<blockquote>{phrase.content}</blockquote>
							{phrase.nickname && (
								<p className="detail-nickname">――{phrase.nickname}</p>
							)}
							<div className="detail-links">
								{links.map(
									({ label, icon, href }) =>
										href && (
											<a
												key={label}
												href={href}
												target="_blank"
												rel="noopener noreferrer"
											>
												<img
													src={`/${icon}.svg`}
													width="20"
													height="20"
													alt=""
												/>{" "}
												{label}
											</a>
										),
								)}
							</div>
						</div>
					</div>
				</div>
			</article>
		</dialog>
	);
}

export function App({
	phrases,
	initialId,
}: {
	phrases: readonly Phrase[];
	initialId?: string | null;
}) {
	const [initialPhrase] = useState(() =>
		phrases.find(({ id }) => id === initialId),
	);
	const [detail, setDetail] = useState<Phrase | null>(
		() => initialPhrase ?? null,
	);
	const [bookshelfLoaded, setBookshelfLoaded] = useState(false);

	return (
		<main>
			<img
				className="bookshelf"
				src="/bookshelf.jpg"
				alt=""
				data-loaded={bookshelfLoaded || undefined}
				onLoad={() => setBookshelfLoaded(true)}
			/>
			<PhrasePanel
				phrases={phrases}
				initialPhrase={initialPhrase}
				onSelect={setDetail}
			/>
			{phrases.length === 0 && (
				<p className="empty-panel">表示できる一文がありません。</p>
			)}
			<a
				className="site-share"
				href={twitterLink()}
				target="_blank"
				rel="noopener noreferrer"
				aria-label="Twitterで共有"
			>
				<img src="/twitter.svg" width="25" height="25" alt="" />
			</a>
			{detail && (
				<PhraseDetail phrase={detail} onClose={() => setDetail(null)} />
			)}
		</main>
	);
}
