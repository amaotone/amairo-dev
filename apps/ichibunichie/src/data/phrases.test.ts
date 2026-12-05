import { describe, expect, it } from "vitest";
import { parsePhrases } from "./phrases";

const record = { id: "one", content: "ある一文", book: { title: "ある本" } };

describe("parsePhrases", () => {
	it.each([
		{ input: null },
		{ input: {} },
		{ input: [null] },
		{ input: [{ ...record, content: 42 }] },
		{ input: [{ ...record, book: { title: "" } }] },
		{ input: [{ ...record, createdAt: "not an ISO timestamp" }] },
		{ input: [record, record] },
	])("不正なデータを拒否する: $input", ({ input }) => {
		expect(() => parsePhrases(input)).toThrow(TypeError);
	});

	it("商店を偽装したリンク、認証情報付き URL、実行可能な URL を公開しない", () => {
		const [phrase] = parsePhrases([
			{
				...record,
				font: "Unknown font",
				book: {
					...record.book,
					imageUrl: "https://reader:password@example.com/cover.jpg",
					amazonUrl: "https://amazon.co.jp.example.com/",
					rakutenUrl: "javascript:void(0)",
				},
			},
		]);

		expect(phrase.font).toBe("Noto Serif JP");
		expect(phrase.book.imageUrl).toBeNull();
		expect(phrase.book.rakutenUrl).toBeNull();
		const amazon = new URL(phrase.book.amazonUrl);
		expect(amazon.origin).toBe("https://www.amazon.co.jp");
		expect(amazon.searchParams.get("k")).toBe("ある本");
	});

	it("安全な書影と楽天のリンクを保持する", () => {
		const imageUrl = "https://thumbnail.image.rakuten.co.jp/cover.jpg";
		const rakutenUrl = "https://books.rakuten.co.jp/rb/123/";
		const [phrase] = parsePhrases([
			{ ...record, book: { ...record.book, imageUrl, rakutenUrl } },
		]);
		expect(phrase.book.imageUrl).toBe(imageUrl);
		expect(phrase.book.rakutenUrl).toBe(rakutenUrl);
	});

	it("エクスポートの ISO 日時と null を保持し、書籍の欠損フィールドを許容する", () => {
		const iso = "2022-03-15T13:55:39.893Z";
		const [dated, undated] = parsePhrases([
			{
				...record,
				createdAt: iso,
				book: { ...record.book, isbn: "9784043898053" },
			},
			{ ...record, id: "two", createdAt: null },
		]);
		expect(dated.createdAt).toBe(iso);
		expect(dated.book.isbn).toBe("9784043898053");
		expect(dated.book.asin).toBeUndefined();
		expect(dated.book.hasImage).toBeUndefined();
		expect(undated.createdAt).toBeNull();
	});
});
