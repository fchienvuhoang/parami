import { HeartHandshake } from "lucide-react";

export function PublicPageFooter() {
  return (
    <footer className="public-footer">
      <HeartHandshake aria-hidden="true" className="mx-auto h-6 w-6 text-emerald-700" />
      <p className="mt-3 font-serif text-xl text-emerald-950">Mỗi thiện tâm, một hạt lành.</p>
      <p className="mt-2 text-xs leading-6 text-stone-500">Pāramī Group · Thông tin thiện pháp và hùn phước công khai</p>
    </footer>
  );
}
