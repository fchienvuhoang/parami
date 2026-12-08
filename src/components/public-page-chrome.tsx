import { HeartHandshake } from "lucide-react";

export function PublicDanaQuote() {
  return (
    <figure className="py-5 text-center sm:py-6">
      <blockquote className="font-serif text-base leading-7 text-emerald-950 sm:text-lg">
        <p>Lấy thí thắng xan tham.</p>
      </blockquote>
      <figcaption className="mt-2 text-xs text-stone-500">
        <a href="https://hoangphap.org/nguyen-giac-tu-giai-thoat-bo-thi-cung-duong/" target="_blank" rel="noopener noreferrer" className="underline decoration-stone-300 underline-offset-4 hover:text-emerald-800">Trích Kinh Pháp Cú · Kệ 223 · HT. Thích Minh Châu dịch</a>
      </figcaption>
    </figure>
  );
}

export function PublicPageFooter() {
  return (
    <footer className="public-footer">
      <HeartHandshake aria-hidden="true" className="mx-auto h-6 w-6 text-emerald-700" />
      <p className="mt-2 text-xs leading-6 text-stone-500">Pāramī Group · Thông tin thiện pháp và hùn phước công khai</p>
    </footer>
  );
}
