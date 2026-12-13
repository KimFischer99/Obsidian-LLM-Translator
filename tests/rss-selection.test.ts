import assert from "node:assert/strict";
import test from "node:test";
import { PdfSelectionReader } from "../src/pdfSelection.ts";
import type { PdfOllamaTranslatorSettings } from "../src/types.ts";

test("RSS article selection is translated only in global scope", () => {
	const rect = { x: 10, y: 20, left: 10, top: 20, width: 120, height: 20 };
	const content = { contains: (node: unknown) => node === textNode };
	const element = {
		closest: (selector: string) => selector === ".rss-modal .rss-content" ? content : null,
	};
	const textNode = { instanceOf: () => false, parentElement: element };
	const range = { commonAncestorContainer: textNode, getClientRects: () => [rect] };
	const selection = { rangeCount: 1, isCollapsed: false, getRangeAt: () => range, toString: () => "Selected article text" };
	const document = { getSelection: () => selection, elementFromPoint: () => null };
	Object.assign(element, { ownerDocument: document });
	Object.defineProperty(globalThis, "Element", { value: class {}, configurable: true });
	const settings = { translationScope: "global", maxSelectionChars: 5000, restrictSourceLanguages: false } as PdfOllamaTranslatorSettings;
	const view = { containerEl: { querySelector: () => null }, getViewType: () => "RSS_FEED" };
	const app = { workspace: { activeLeaf: { view } } };
	const reader = new PdfSelectionReader(app as never, () => settings, () => {});

	assert.equal(reader.readSelection(document as never)?.text, "Selected article text");
	settings.translationScope = "pdf-only";
	assert.equal(reader.readSelection(document as never), null);
});
