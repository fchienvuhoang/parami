"use client";

import { Check, Copy, Download, Loader2 } from "lucide-react";
import { useEffect, useState, type RefObject } from "react";
import { copyElementAsPng, downloadElementAsPng } from "@/lib/download-image";

export function TransactionImageActions({
  modalRef,
  transactionCode,
}: {
  modalRef: RefObject<HTMLElement | null>;
  transactionCode: string;
}) {
  const [pending, setPending] = useState<"copy" | "download" | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function exportImage(action: "copy" | "download") {
    const element = modalRef.current;
    if (!element || pending) return;
    setError("");
    setCopied(false);
    setPending(action);
    try {
      if (action === "download") {
        await downloadElementAsPng(element, `giao-dich-${transactionCode}`);
      } else if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") {
        setError("Trình duyệt chưa hỗ trợ sao chép ảnh. Anh/chị có thể chọn Tải ảnh.");
      } else {
        await copyElementAsPng(element);
        setCopied(true);
      }
    } catch {
      setError(action === "copy"
        ? "Chưa sao chép được ảnh. Vui lòng kiểm tra quyền truy cập bộ nhớ tạm hoặc chọn Tải ảnh."
        : "Không thể tạo ảnh giao dịch. Vui lòng thử lại.");
    } finally {
      setPending(null);
    }
  }

  const CopyIcon = copied ? Check : Copy;
  const buttonClass = "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm disabled:opacity-60";
  return (
    <div data-export-exclude="true" className="mt-4 flex flex-wrap justify-center gap-2">
      <button
        type="button"
        disabled={!!pending}
        onClick={() => exportImage("copy")}
        className={`${buttonClass} bg-amber-900 text-white hover:bg-amber-950`}
      >
        {pending === "copy" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CopyIcon className="h-4 w-4" />}
        <span aria-live="polite">{copied ? "Đã sao chép" : "Copy ảnh"}</span>
      </button>
      <button
        type="button"
        disabled={!!pending}
        onClick={() => exportImage("download")}
        className={`${buttonClass} border border-amber-900/30 bg-white/60 text-amber-900 hover:bg-white`}
      >
        {pending === "download" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        Tải ảnh
      </button>
      {error && <p role="alert" className="w-full text-center text-sm text-red-800">{error}</p>}
    </div>
  );
}
