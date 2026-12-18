import { useCallback, useEffect, useState } from "react";
import { fetchGallery, type Entry } from "@/lib/gallery";

/** 元ギャラリーの読み込み状態 */
type GalleryState =
  | { status: "loading" }
  | { status: "ready"; entries: Entry[] }
  /** network: 取得できない、structure: 取得できたが 1 件も読み取れない */
  | { status: "error"; reason: "network" | "structure" };

/**
 * 元ギャラリーを読み込む。
 * @returns {{ gallery: GalleryState, retry: () => void }} 読み込み状態と、読み込み直す関数
 */
export function useGallery(): { gallery: GalleryState; retry: () => void } {
  const [gallery, setGallery] = useState<GalleryState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchGallery(controller.signal).then(
      (entries) => {
        if (controller.signal.aborted) return;
        setGallery(
          entries.length === 0
            ? { status: "error", reason: "structure" }
            : { status: "ready", entries },
        );
      },
      () => {
        if (controller.signal.aborted) return;
        setGallery({ status: "error", reason: "network" });
      },
    );
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setGallery({ status: "loading" });
    setAttempt((current) => current + 1);
  }, []);

  return { gallery, retry };
}
