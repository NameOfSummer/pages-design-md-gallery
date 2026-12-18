import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { buildGalleryHtml } from "./test/galleryHtml";

/** 30 件の一覧（1 ページに収まらない件数）。s30 が最も新しい */
const GALLERY_HTML = buildGalleryHtml(
  Array.from({ length: 30 }, (_, index) => ({
    slug: `s${index + 1}`,
    name: `サービス${index + 1}`,
    category: index === 0 ? "media" : "consumer",
  })),
);

/** fetch の代わり */
const fetchMock = vi.fn<typeof fetch>();

/**
 * 表示中のカードの名前を返す。
 * @returns {Array<string | null>} 名前の並び
 */
function getNames() {
  return screen
    .queryAllByRole("heading", { level: 2 })
    .map((heading) => heading.textContent);
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/");
  fetchMock.mockImplementation(async (url) =>
    String(url).endsWith("gallery.html")
      ? new Response(GALLERY_HTML)
      : new Response("# DESIGN.md 本文"),
  );
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("App", () => {
  it("新着順に 24 件ずつ出し、ページ番号を URL に残す", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("30 件中 1〜24 件");
    expect(getNames()[0]).toBe("サービス30");
    expect(getNames()).toHaveLength(24);

    await user.click(screen.getByRole("button", { name: "2 ページ" }));
    expect(getNames()).toHaveLength(6);
    expect(window.location.search).toBe("?page=2");
    expect(screen.getByText("30 件中 25〜30 件")).toHaveFocus();

    window.history.back();
    await screen.findByText("30 件中 1〜24 件");
  });

  it("検索すると絞り込まれ、1 ページ目に戻る", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/?page=2");
    render(<App />);
    await screen.findByText("30 件中 25〜30 件");
    await user.type(screen.getByRole("searchbox"), "ｻｰﾋﾞｽ1 noto");
    await screen.findByText("11 件中 1〜11 件");
    expect(new URLSearchParams(window.location.search).get("page")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Media" }));
    expect(getNames()).toEqual(["サービス1"]);
    await user.click(screen.getByRole("button", { name: "検索語を消す" }));
    expect(window.location.search).toBe("?category=media");
  });

  it("お気に入りを保存し、それだけを表示できる", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(
      await screen.findByRole("button", {
        name: "サービス28 をお気に入りに入れる",
      }),
    );
    unmount();
    render(<App />);
    await screen.findByText("30 件中 1〜24 件");
    await user.click(screen.getByRole("button", { name: /お気に入りだけ/ }));
    expect(getNames()).toEqual(["サービス28"]);
  });

  it("プレビューをモーダルで開いて閉じられ、別タブのリンクもある", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      await screen.findByRole("button", {
        name: "サービス30 のプレビューを拡大",
      }),
    );
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("link", { name: /別タブで開く/ }),
    ).toHaveAttribute(
      "href",
      "https://kzhrknt.github.io/awesome-design-md-jp/design-md/s30/preview.html",
    );
    await user.click(within(dialog).getByRole("button", { name: "閉じる" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("DESIGN.md を DESIGN_<スラッグ>.md としてダウンロードする", async () => {
    const user = userEvent.setup();
    URL.createObjectURL = vi.fn(() => "blob:test");
    URL.revokeObjectURL = vi.fn();
    const names: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      names.push(this.download);
    });
    render(<App />);
    await user.click(
      await screen.findByRole("button", {
        name: "サービス30 の DESIGN.md をダウンロード",
      }),
    );
    await screen.findByText("ダウンロードしました");
    expect(names).toEqual(["DESIGN_s30.md"]);
  });

  it("DESIGN.md をコピーし、失敗したら知らせる", async () => {
    const user = userEvent.setup();
    const copied: string[] = [];
    // ブラウザと同じく、渡された Promise を待ってから書き込む
    vi.stubGlobal(
      "ClipboardItem",
      class {
        constructor(readonly data: Record<string, Promise<Blob>>) {}
      },
    );
    vi.spyOn(navigator.clipboard, "write").mockImplementation(
      async ([item]) => {
        const { data } = item as unknown as {
          data: Record<string, Promise<Blob>>;
        };
        await data["text/plain"];
        copied.push("text/plain");
      },
    );
    render(<App />);
    const button = await screen.findByRole("button", {
      name: "サービス30 の DESIGN.md をコピー",
    });
    await user.click(button);
    await screen.findByText("コピーしました");
    expect(fetchMock.mock.lastCall?.[0]).toBe(
      "https://kzhrknt.github.io/awesome-design-md-jp/design-md/s30/DESIGN.md",
    );

    fetchMock.mockResolvedValue(new Response("", { status: 404 }));
    await user.click(button);
    await screen.findByText("コピーできませんでした");
    expect(copied).toHaveLength(1);
  });

  it("取得に失敗したら、再試行で読み込み直せる", async () => {
    const user = userEvent.setup();
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    render(<App />);
    await screen.findByText(/取得できませんでした/);
    await user.click(screen.getByRole("button", { name: "もう一度読み込む" }));
    await screen.findByText("30 件中 1〜24 件");
  });

  it("1 件も読み取れなければ、形式が変わったと知らせる", async () => {
    fetchMock.mockResolvedValueOnce(new Response("<p>別のページ</p>"));
    render(<App />);
    await screen.findByText(/形式が変わった/);
  });
});
