import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, HeartHandshake } from "lucide-react";

export function PublicPageHeader() {
  return (
    <nav aria-label="Điều hướng công khai" className="public-nav">
      <Link href="/thien-phap" className="flex min-w-0 items-center gap-3 rounded-lg">
        <Image src="/parami-logo.png" alt="" width={44} height={44} priority className="h-11 w-11 rounded-full border border-stone-200 object-cover" />
        <span><span className="block text-base font-semibold tracking-tight text-emerald-950">Pāramī Group</span><span className="block text-[10px] uppercase tracking-[0.2em] text-stone-500">Cùng nhau gieo thiện lành</span></span>
      </Link>
      <Link href="/thien-phap" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-stone-200 bg-white/70 px-3 py-2.5 text-xs font-medium text-emerald-900 sm:px-4 sm:text-sm">Các thiện pháp<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
    </nav>
  );
}

export function PublicPageFooter() {
  return (
    <footer className="public-footer">
      <HeartHandshake aria-hidden="true" className="mx-auto h-6 w-6 text-emerald-700" />
      <p className="mt-3 font-serif text-xl text-emerald-950">Mỗi thiện tâm, một hạt lành.</p>
      <p className="mt-2 text-xs leading-6 text-stone-500">Pāramī Group · Thông tin thiện pháp và hùn phước công khai</p>
    </footer>
  );
}
