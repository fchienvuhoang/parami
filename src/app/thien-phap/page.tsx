import type { Metadata } from "next";
import { ArrowRight, HeartHandshake, Sparkles } from "lucide-react";
import { PublicPageHeader, PublicPageFooter } from "@/components/public-page-chrome";
import { connection } from "next/server";
import { getCachedPublicCampaignList } from "@/lib/public-campaign";

export const metadata: Metadata = {
  title: "Các thiện pháp đang thực hiện | Pāramī Group",
  description: "Danh sách các thiện pháp đang được Pāramī Group thực hiện.",
};

export const revalidate = false;

export default async function PublicCampaignListPage() {
  await connection();
  const campaigns = await getCachedPublicCampaignList();

  return (
    <main className="public-page">
      <PublicPageHeader />
      <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <header className="public-list-hero">
          <div className="relative z-10 max-w-2xl">
            <p className="public-eyebrow"><Sparkles aria-hidden="true" className="h-3.5 w-3.5" /> DĀNA PĀRAMĪ · BỐ THÍ BA LA MẬT</p>
            <h1 className="mt-6 font-serif text-4xl leading-[1.15] tracking-tight text-emerald-950 sm:text-6xl">Cùng gieo duyên lành,<br /><span className="text-emerald-700">lan tỏa phước báu.</span></h1>
            <p className="mt-6 max-w-lg text-sm leading-7 text-stone-600 sm:text-base">Kính mời quý thí chủ đồng hành cùng Pāramī Group trong các thiện pháp và theo dõi danh sách hùn phước công khai.</p>
            <a href="#thien-phap" className="mt-7 inline-flex items-center gap-3 rounded-full bg-emerald-900 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-emerald-800">Khám phá các thiện pháp<ArrowRight aria-hidden="true" className="h-4 w-4" /></a>
          </div>
          <div aria-hidden="true" className="public-hero-art"><HeartHandshake strokeWidth={0.7} /></div>
        </header>
        <div id="thien-phap" className="mb-6 mt-12 flex scroll-mt-6 flex-wrap items-end justify-between gap-3">
          <div><p className="public-eyebrow">KẾT NỐI THIỆN TÂM</p><h2 className="mt-2 font-serif text-3xl text-emerald-950">Các thiện pháp đang thực hiện</h2></div>
          <span className="rounded-full border border-emerald-900/10 bg-white px-3 py-1.5 text-xs text-stone-600">{campaigns.length} thiện pháp</span>
        </div>
        <section aria-label="Danh sách thiện pháp" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign, index) => (
            <article
              key={campaign.code}
              className="public-campaign-card group"
            >
              <div className="mb-6 flex items-center justify-between"><span className="font-mono text-xs text-stone-400">{String(index + 1).padStart(2, "0")}</span><span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />Đang thực hiện</span></div>
              <div className="flex items-start gap-3">
                <span className="shrink-0 rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                  <HeartHandshake className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="break-words text-lg font-semibold leading-7 text-zinc-950">{campaign.name}</h3>
                  <p className="mt-1 break-all font-mono text-xs text-zinc-400">{campaign.code}</p>
                </div>
              </div>

              {campaign.description ? (
                <p className="mt-4 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-stone-600">
                  {campaign.description}
                </p>
              ) : (
                <div className="flex-1" />
              )}

              <a
                href={`/thien-phap/${encodeURIComponent(campaign.code)}`}
                className="mt-6 inline-flex w-full items-center justify-between gap-2 border-t border-stone-100 pt-5 text-sm font-semibold text-emerald-800 transition group-hover:text-emerald-600"
              >
                Xem thiện pháp
                <ArrowRight className="h-4 w-4" />
              </a>
            </article>
          ))}
        </section>

        {campaigns.length === 0 ? (
          <section className="rounded-2xl border border-stone-200 bg-white px-5 py-14 text-center shadow-sm">
            <HeartHandshake className="mx-auto h-9 w-9 text-stone-300" />
            <h2 className="mt-4 font-semibold text-zinc-800">Chưa có thiện pháp đang chạy</h2>
            <p className="mt-2 text-sm text-stone-500">Danh sách sẽ được cập nhật khi nhóm bắt đầu thiện pháp mới.</p>
          </section>
        ) : null}

      </div>
      <PublicPageFooter />
    </main>
  );
}
