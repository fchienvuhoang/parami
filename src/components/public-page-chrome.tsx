export function PublicPageFooter() {
  return (
    <footer className="public-footer">
      <figure className="flex flex-wrap items-baseline justify-center gap-x-2">
        <blockquote className="font-serif text-base leading-7 text-emerald-950 sm:text-lg">
          <p>Lấy thí thắng xan tham.</p>
        </blockquote>
        <figcaption className="text-xs text-stone-500">
          <a href="https://hoangphap.org/nguyen-giac-tu-giai-thoat-bo-thi-cung-duong/" target="_blank" rel="noopener noreferrer" className="underline decoration-stone-300 underline-offset-4 hover:text-emerald-800">Pháp Cú · Kệ 223 · HT. Thích Minh Châu dịch</a>
        </figcaption>
      </figure>
      <p className="mt-1 text-xs text-stone-500">Pāramī Group · Thông tin thiện pháp và hùn phước công khai</p>
    </footer>
  );
}
