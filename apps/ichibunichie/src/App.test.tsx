import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { parsePhrases } from "./data/phrases";

const content = "第一行\n<strong>第二行</strong>";
const phrases = parsePhrases([
	{
		id: "one & two",
		content,
		nickname: "読書家",
		font: "Noto Sans JP",
		book: {
			title: "最初の本",
			author: "著者",
			amazonUrl: "https://www.amazon.co.jp/dp/123",
		},
	},
	{ id: "two", content: "次のフレーズ", book: { title: "次の本" } },
]);

const quoteButtons = () =>
	within(screen.getByRole("list", { name: "一文一覧" })).getAllByRole("button");

beforeEach(() => {
	vi.useFakeTimers();
	let seed = 7;
	vi.spyOn(Math, "random").mockImplementation(() => {
		seed = (91 * seed + 3) % 997;
		return seed / 997;
	});
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe("一文一会", () => {
	it("改行とマークアップを文字として表示する", () => {
		render(<App phrases={phrases} />);
		act(() => vi.advanceTimersByTime(200));
		const quote = quoteButtons().find(
			(button) => button.textContent === content,
		);
		expect(quote).toBeDefined();
		expect(quote?.querySelector("strong")).toBeNull();
		expect(screen.queryByRole("link", { name: "投稿" })).toBeNull();
	});

	it("6件のモバイル枠が埋まると2.5秒ごとに一文だけ入れ替える", () => {
		vi.stubGlobal("innerWidth", 375);
		const archive = parsePhrases(
			Array.from({ length: 8 }, (_, i) => ({
				id: `phrase-${i}`,
				content: `一文 ${i}`,
				book: { title: `本 ${i}` },
			})),
		);
		render(<App phrases={archive} />);
		act(() => vi.advanceTimersByTime(600));
		const before = quoteButtons().map((button) => button.textContent);
		expect(before).toHaveLength(6);
		act(() => vi.advanceTimersByTime(2499));
		expect(quoteButtons().map((button) => button.textContent)).toEqual(before);
		act(() => vi.advanceTimersByTime(1));
		const after = quoteButtons().map((button) => button.textContent);
		expect(after).toHaveLength(6);
		expect(after.slice(0, 5)).toEqual(before.slice(1));
		expect(before).not.toContain(after[5]);
	});

	it("選んだ本の詳細と共有リンクを表示して閉じる", async () => {
		render(<App phrases={phrases} />);
		act(() => vi.advanceTimersByTime(200));
		fireEvent.click(screen.getByRole("button", { name: content }));
		const dialog = within(screen.getByRole("dialog", { name: "最初の本" }));
		expect(dialog.getByText("――読書家")).toBeTruthy();
		expect(
			dialog.getByRole("link", { name: "Amazon" }).getAttribute("href"),
		).toBe("https://www.amazon.co.jp/dp/123");

		const share = new URL(
			dialog.getByRole("link", { name: "シェア" }).getAttribute("href") ?? "",
		);
		expect(share.searchParams.get("text")).toBe(content);
		expect(share.searchParams.get("url")).toBe(
			"https://ichibunichie.com?id=one%20%26%20two",
		);

		fireEvent.click(dialog.getByRole("button", { name: "詳細を閉じる" }));
		await act(async () => vi.advanceTimersByTimeAsync(250));
		expect(document.querySelector("dialog")).toBeNull();
	});

	it("共有された一文を開き、不明な ID では一覧を表示する", () => {
		const { unmount } = render(<App phrases={phrases} initialId="two" />);
		expect(screen.getByRole("dialog", { name: "次の本" })).toBeTruthy();
		unmount();
		render(<App phrases={phrases} initialId="unknown" />);
		expect(screen.queryByRole("dialog")).toBeNull();
		act(() => vi.advanceTimersByTime(200));
		expect(quoteButtons().map((button) => button.textContent)).toContain(
			content,
		);
	});
});
