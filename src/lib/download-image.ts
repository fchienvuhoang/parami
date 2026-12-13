import { toBlob, toPng } from "html-to-image";

function pngOptions() {
  return {
    cacheBust: true,
    pixelRatio: Math.max(2, Math.min(window.devicePixelRatio, 3)),
    backgroundColor: "#fff7dc",
    filter: (node: HTMLElement) =>
      !(node instanceof HTMLElement && node.dataset.exportExclude === "true"),
  };
}

async function createPngBlob(element: HTMLElement) {
  await document.fonts.ready;
  const blob = await toBlob(element, pngOptions());
  if (!blob) throw new Error("Không thể tạo ảnh PNG.");
  return blob;
}

export function copyElementAsPng(element: HTMLElement) {
  // Safari requires the clipboard write to start during the click event.
  const item = new ClipboardItem({ "image/png": createPngBlob(element) });
  return navigator.clipboard.write([item]);
}

export async function downloadElementAsPng(element: HTMLElement, fileName: string) {
  await document.fonts.ready;
  const dataUrl = await toPng(element, pngOptions());
  const link = document.createElement("a");
  link.download = `${safeFileName(fileName)}.png`;
  link.href = dataUrl;
  link.click();
}

function safeFileName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100) || "chi-tiet-giao-dich";
}
