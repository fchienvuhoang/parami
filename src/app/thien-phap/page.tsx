import type { Metadata } from "next";
import { ArrowRight, HeartHandshake } from "lucide-react";
import { PublicDanaQuote, PublicPageFooter } from "@/components/public-page-chrome";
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
      <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <PublicDanaQuote />
        <header id="thien-phap" className="flex flex-wrap items-end justify-between gap-3 pb-5 pt-6 sm:pb-6 sm:pt-8">
          <div>
            <p className="public-eyebrow">KẾT NỐI THIỆN TÂM</p>
            <h1 className="mt-2 font-serif text-xl leading-snug text-emerald-950 sm:text-3xl">Các thiện pháp đang thực hiện</h1>
          </div>
          <span className="shrink-0 rounded-full border border-emerald-900/10 bg-white px-3 py-1.5 text-xs text-stone-600">{campaigns.length} thiện pháp</span>
        </header>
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
                  <h2 className="break-words text-sm font-semibold leading-6 sm:text-lg sm:leading-7 text-zinc-950">{campaign.name}</h2>
                  <p className="mt-1 break-all font-mono text-xs text-zinc-400">{campaign.code}</p>
                </div>
              </div>

              {campaign.description ? (
                <p className="mt-4 flex-1 whitespace-pre-wrap break-words text-[13px] leading-6 text-stone-600">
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
