import data from "@phrase-data";

type Font = "Noto Serif JP" | "Noto Sans JP" | "DotGothic16" | "Reggae One";

export type Phrase = {
	readonly id: string;
	readonly content: string;
	readonly nickname: string;
	readonly font: Font;
	readonly createdAt: string | null;
	readonly book: {
		readonly title: string;
		readonly author: string;
		readonly isbn?: string;
		readonly asin?: string;
		readonly hasImage?: boolean;
		readonly imageUrl: string | null;
		readonly amazonUrl: string;
		readonly rakutenUrl: string | null;
	};
};

function httpsUrl(value: unknown): URL | null {
	if (typeof value !== "string") return null;
	try {
		const url = new URL(value);
		return url.protocol === "https:" && !url.username && !url.password
			? url
			: null;
	} catch {
		return null;
	}
}

function merchantLink(value: unknown, domain: string) {
	const url = httpsUrl(value);
	if (!url || (url.hostname !== domain && !url.hostname.endsWith(`.${domain}`)))
		return null;
	return url.href;
}

function phraseFont(value: unknown): Font {
	switch (value) {
		case "Noto Sans JP":
		case "DotGothic16":
		case "Reggae One":
			return value;
		default:
			return "Noto Serif JP";
	}
}

export function parsePhrases(input: unknown): readonly Phrase[] {
	if (!Array.isArray(input))
		throw new TypeError("Phrase data must be an array");

	const ids = new Set<string>();
	return input.map((record: unknown, index) => {
		if (
			typeof record !== "object" ||
			record === null ||
			!("id" in record) ||
			typeof record.id !== "string" ||
			!record.id.trim() ||
			!("content" in record) ||
			typeof record.content !== "string" ||
			!record.content.trim() ||
			!("book" in record) ||
			typeof record.book !== "object" ||
			record.book === null ||
			!("title" in record.book) ||
			typeof record.book.title !== "string" ||
			!record.book.title.trim()
		) {
			throw new TypeError(`Invalid phrase at index ${index}`);
		}
		if (ids.has(record.id))
			throw new TypeError(`Duplicate phrase ID at index ${index}`);
		ids.add(record.id);

		const { id, content, book } = record;
		const title = record.book.title;
		const createdAt = "createdAt" in record ? record.createdAt : null;
		if (
			createdAt != null &&
			(typeof createdAt !== "string" ||
				!/^\d{4}-\d{2}-\d{2}T/.test(createdAt) ||
				!Number.isFinite(Date.parse(createdAt)))
		) {
			throw new TypeError(`Invalid phrase timestamp at index ${index}`);
		}
		return {
			id,
			content,
			nickname:
				"nickname" in record && typeof record.nickname === "string"
					? record.nickname
					: "",
			font: phraseFont("font" in record ? record.font : undefined),
			createdAt: createdAt ?? null,
			book: {
				title,
				author:
					"author" in book && typeof book.author === "string"
						? book.author
						: "",
				isbn:
					"isbn" in book && typeof book.isbn === "string"
						? book.isbn
						: undefined,
				asin:
					"asin" in book && typeof book.asin === "string"
						? book.asin
						: undefined,
				hasImage:
					"hasImage" in book && typeof book.hasImage === "boolean"
						? book.hasImage
						: undefined,
				imageUrl:
					httpsUrl("imageUrl" in book ? book.imageUrl : undefined)?.href ??
					null,
				amazonUrl:
					merchantLink(
						"amazonUrl" in book ? book.amazonUrl : undefined,
						"amazon.co.jp",
					) ??
					`https://www.amazon.co.jp/s?${new URLSearchParams({ k: title })}`,
				rakutenUrl: merchantLink(
					"rakutenUrl" in book ? book.rakutenUrl : undefined,
					"rakuten.co.jp",
				),
			},
		};
	});
}

export const phrases = parsePhrases(data);
