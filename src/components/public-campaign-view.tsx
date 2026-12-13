"use client";

import { useModalEscape } from "./use-modal-escape";
import { ArrowDownLeft, ArrowUpRight, HeartHandshake, Search, X } from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { PublicDanaQuote, PublicPageFooter } from "@/components/public-page-chrome";
import { TransactionImageActions } from "@/components/transaction-image-actions";
import type { PublicCampaignData, PublicCampaignTransaction } from "@/lib/public-campaign";
import { redactPhoneNumbers } from "@/lib/privacy";
import { normalizeTransferText } from "@/lib/text";

const MONTHLY_EXPENSE_CAMPAIGN_CODES = new Set(["quy-hang-thang", "quy-nhom-1"]);

const statusLabels = {
  ACTIVE: "Đang thực hiện",
  PAUSED: "Tạm dừng",
  COMPLETED: "Hoàn tất",
};

const statusClassNames = {
  ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  PAUSED: "border-amber-200 bg-amber-50 text-amber-700",
  COMPLETED: "border-zinc-200 bg-zinc-50 text-zinc-600",
};

export function PublicCampaignView({ data }: { data: PublicCampaignData }) {
  const [query, setQuery] = useState("");
  const [transactionFilter, setTransactionFilter] = useState<"all" | "income" | "refund" | "expense">("all");
  const [detailTransaction, setDetailTransaction] = useState<PublicCampaignTransaction | null>(null);
  const normalizedQuery = normalizeTransferText(query);
  const showMonthlyExpenses = MONTHLY_EXPENSE_CAMPAIGN_CODES.has(data.code);

  const filteredTransactions = useMemo(() => {
    return data.transactions.filter((transaction) => {
      if (transactionFilter === "refund" && !transaction.isRefund) return false;
      if (transactionFilter === "income" && (transaction.isRefund || transaction.creditAmount <= 0)) return false;
      if (transactionFilter === "expense" && transaction.creditAmount > 0) return false;
      if (!normalizedQuery) return true;
      const searchableText = [
        transaction.description,
        transaction.groupedContribution?.title,
        transaction.groupedContribution?.note,
        ...(transaction.groupedContribution?.entries.flatMap((entry) => [entry.donorName, entry.note]) ?? []),
      ].filter(Boolean).join(" ");
      return normalizeTransferText(searchableText).includes(normalizedQuery);
    }).sort(compareTransactionNewestFirst);
  }, [data.transactions, normalizedQuery, transactionFilter]);

  return (
    <div className="public-page">
      <PublicDanaQuote />
      <header className="public-detail-hero relative overflow-hidden border-y border-emerald-900/10">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start gap-3">
            <Image src="/parami-logo.png" alt="Logo Pāramī Group" width={48} height={48} priority className="h-10 w-10 shrink-0 rounded-full border border-white object-cover sm:h-12 sm:w-12" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="font-medium text-emerald-800">Thiện pháp <span className="break-all font-mono">{data.code}</span></span>
                <span className={`rounded-full border px-2 py-0.5 font-medium ${statusClassNames[data.status]}`}>{statusLabels[data.status]}</span>
              </div>
              <h1 className="mt-1 text-base font-semibold leading-snug text-emerald-950 sm:text-xl">{data.name}</h1>
              {data.description ? <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-stone-600 sm:text-sm">{data.description}</p> : null}
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-2 overflow-hidden rounded-xl border border-emerald-900/10 bg-white/75 sm:grid-cols-4">
            <div className="bg-emerald-950 px-3 py-3 text-white sm:px-4">
              <dt className="text-[11px] text-emerald-200">Tịnh tài hiện còn</dt>
              <dd className="mt-1 break-words text-base font-semibold tabular-nums sm:text-lg">{money(data.balance)}</dd>
            </div>
            <div className="px-3 py-3 sm:px-4">
              <dt className="text-[11px] text-stone-500">Đã hùn phước</dt>
              <dd className="mt-1 break-words text-sm font-semibold tabular-nums text-emerald-800 sm:text-base">{money(data.income)}</dd>
            </div>
            <div className="border-t border-emerald-900/10 px-3 py-3 sm:border-l sm:border-t-0 sm:px-4">
              <dt className="text-[11px] text-stone-500">Đã cúng dường</dt>
              <dd className="mt-1 break-words text-sm font-semibold tabular-nums text-amber-700 sm:text-base">{money(data.expenses)}</dd>
            </div>
            <div className="border-l border-t border-emerald-900/10 px-3 py-3 sm:border-t-0 sm:px-4">
              <dt className="text-[11px] text-stone-500">Số lượt hùn phước</dt>
              <dd className="mt-1 text-sm font-semibold tabular-nums text-emerald-950 sm:text-base">{data.transactionCount.toLocaleString("vi-VN")}</dd>
            </div>
          </dl>
          {data.refunds > 0 && (
            <p className="mt-2 text-xs text-stone-700">
              Đã trừ {money(data.refunds)} hoàn tiền khỏi tổng chi. Khoản này không tính vào tiền và số lượt hùn phước.
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {data.status === "ACTIVE" && (
          <DonationGuide key={data.code} code={data.code.toUpperCase()} />
        )}

        {data.transfers.length > 0 ? (
          <section className="rounded-md border border-amber-200 bg-amber-50 p-3 shadow-sm sm:p-4">
            <h2 className="text-base font-semibold text-amber-950">Điều chuyển nội bộ</h2>
            <p className="mt-1 text-xs text-stone-600">Đã tính vào tịnh tài hiện còn; không tính thành khoản hùn phước mới hoặc chi phí thực tế.</p>
            <div className="mt-3 space-y-3">
              {data.transfers.map((transfer) => (
                <div key={transfer.id} className="rounded-md border border-amber-200 bg-white p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a href={`/tp/${transfer.otherCode}`} className="font-semibold text-amber-900 underline">
                      {transfer.direction === "IN" ? "Chuyển vào từ" : "Chuyển đi sang"} {transfer.otherCode.toUpperCase()}
                    </a>
                    <span className={`font-semibold tabular-nums ${transfer.direction === "IN" ? "text-emerald-700" : "text-red-700"}`}>
                      {transfer.direction === "IN" ? "+" : "−"}{money(transfer.amount)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-stone-500">{new Date(transfer.transferredAt).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })} · {transfer.id}</p>
                  <p className="mt-2 text-stone-700">{transfer.note}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {showMonthlyExpenses ? (
          <section className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm shadow-stone-900/[0.02] sm:p-6">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950">Thống kê thu và chi theo tháng</h2>
              <p className="mt-1 text-xs text-zinc-500">Tổng tịnh tài thu vào và các khoản cúng dường trong từng tháng</p>
            </div>

            {data.monthlyExpenses.length > 0 ? (
              <div className="mt-4 space-y-2">
                {data.monthlyExpenses.map((summary) => (
                  <details key={summary.month} className="group overflow-hidden rounded-md border border-zinc-200">
                  <summary className="flex cursor-pointer list-none flex-col gap-3 bg-zinc-50 px-3 py-3 marker:hidden sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="font-semibold text-zinc-900">{monthLabel(summary.month)}</div>
                      <div className="mt-0.5 text-xs text-zinc-500">
                        {summary.incomeTransactionCount.toLocaleString("vi-VN")} khoản thu · {summary.transactionCount.toLocaleString("vi-VN")} khoản chi
                      </div>
                    </div>
                    <div className="grid w-full grid-cols-2 gap-2 text-right sm:w-auto sm:min-w-72">
                      <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">Tổng thu</div>
                        <div className="mt-0.5 whitespace-nowrap font-semibold tabular-nums text-emerald-800">{money(summary.incomeAmount)}</div>
                      </div>
                      <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wide text-red-700">Thực chi</div>
                        <div className="mt-0.5 whitespace-nowrap font-semibold tabular-nums text-red-700">{money(summary.amount)}</div>
                      </div>
                    </div>
                  </summary>

                  {summary.transactions.length > 0 ? (
                    <div className="min-w-0 border-t border-zinc-200">
                      <table className="responsive-table w-full text-sm">
                      <thead className="bg-white text-xs uppercase text-zinc-500">
                        <tr>
                          <th className="px-3 py-2 text-left">Ngày</th>
                          <th className="px-3 py-2 text-left">Giao dịch</th>
                          <th className="px-3 py-2 text-right">Số tiền</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 bg-white">
                        {summary.transactions.map((transaction) => (
                          <tr key={transaction.id}>
                            <td data-label="Ngày" className="whitespace-nowrap px-3 py-2 align-top tabular-nums text-zinc-600">
                              {transactionDateTime(transaction.transactionDate)}
                            </td>
                            <td data-label="Giao dịch" className="px-3 py-2 align-top text-zinc-800">
                              {redactPhoneNumbers(transaction.description)}
                            </td>
                            <td data-label="Số tiền" className="whitespace-nowrap px-3 py-2 text-right align-top font-semibold tabular-nums text-red-700">
                              {money(transaction.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="border-t border-zinc-200 px-3 py-5 text-center text-sm text-zinc-500">
                      Tháng này chưa có khoản chi.
                    </div>
                  )}
                  </details>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-md border border-dashed border-zinc-200 px-3 py-8 text-center text-sm text-zinc-500">
                Chưa có khoản thu hoặc chi.
              </div>
            )}
          </section>
        ) : null}

        <section className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm shadow-stone-900/[0.02] sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-sm shadow-emerald-900/20">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold tracking-tight text-emerald-950">Giao dịch thu chi</h2>
                <p className="mt-0.5 text-xs text-stone-500">
                  {filteredTransactions.length.toLocaleString("vi-VN")} / {data.transactions.length.toLocaleString("vi-VN")} giao dịch công khai
                </p>
              </div>
            </div>
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <input
                aria-label="Tìm theo phương danh hoặc nội dung"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm theo phương danh hoặc nội dung"
                className="w-full rounded-lg border border-emerald-200 bg-emerald-50/30 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>

          <div aria-label="Lọc giao dịch" className="mt-4 flex gap-2 overflow-x-auto border-t border-stone-100 py-3">
            {([{ value: "all", label: "Tất cả" }, { value: "income", label: "Hùn phước" }, { value: "expense", label: "Cúng dường" }, { value: "refund", label: "Hoàn tiền" }] as const).map((filter) => (
              <button key={filter.value} type="button" aria-pressed={transactionFilter === filter.value} onClick={() => setTransactionFilter(filter.value)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${transactionFilter === filter.value ? "bg-emerald-950 text-white" : "text-stone-500 hover:bg-stone-50"}`}>{filter.label}</button>
            ))}
          </div>
          <ul aria-label="Danh sách giao dịch công khai" className="divide-y divide-stone-200">
            {filteredTransactions.map((transaction) => (
              <PublicTransactionCard key={transaction.id} transaction={transaction} onViewDetail={() => setDetailTransaction(transaction)} />
            ))}
          </ul>
          {filteredTransactions.length === 0 ? <EmptyState /> : null}
        </section>
      </main>
      <PublicPageFooter />
      {detailTransaction ? (
        <PublicTransactionDetailModal
          transaction={detailTransaction}
          campaignCode={data.code}
          onClose={() => setDetailTransaction(null)}
        />
      ) : null}
    </div>
  );
}

function PublicTransactionCard({ transaction, onViewDetail }: {
  transaction: PublicCampaignTransaction;
  onViewDetail: () => void;
}) {
  const meta = transactionMeta(transaction);
  const isIncome = transaction.creditAmount > 0;
  const DirectionIcon = isIncome ? ArrowDownLeft : ArrowUpRight;
  return (
    <li>
      <button type="button" onClick={onViewDetail} aria-label={`Xem chi tiết giao dịch ${transaction.transactionCode}`} className="flex w-full items-start gap-3 rounded-lg py-3 text-left transition hover:bg-stone-50 sm:gap-4 sm:py-4">
        <span aria-hidden="true" className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 ${isIncome ? "bg-emerald-50 text-emerald-700" : "bg-stone-100 text-stone-600"}`}><DirectionIcon className="h-4 w-4" /></span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="text-[11px] tabular-nums text-stone-500 sm:text-xs">{transactionDateTime(transaction.transactionDate)}</span>
            <span className={`ml-auto text-sm font-semibold tabular-nums sm:text-base ${isIncome ? "text-emerald-700" : "text-stone-700"}`}>{isIncome ? "+" : "−"}{money(meta.amount)}</span>
          </span>
          <span className="mt-1 block line-clamp-2 break-words text-[13px] font-medium leading-5 text-stone-800 sm:text-sm">{redactPhoneNumbers(transaction.description)}</span>
          <span className={`mt-2 inline-flex rounded px-2 py-0.5 text-[10px] font-medium sm:text-[11px] ${isIncome ? "bg-emerald-50 text-emerald-700" : "bg-stone-100 text-stone-600"}`}>{meta.label}{transaction.groupedContribution ? ` · ${transaction.groupedContribution.entries.length.toLocaleString("vi-VN")} phương danh` : ""}</span>
        </span>
      </button>
    </li>
  );
}

function EmptyState() {
  return <div className="px-3 py-10 text-center text-sm text-zinc-500">Không có giao dịch phù hợp.</div>;
}

function PublicTransactionDetailModal({
  transaction,
  campaignCode,
  onClose,
}: {
  transaction: PublicCampaignTransaction;
  campaignCode: string;
  onClose: () => void;
}) {
  const batch = transaction.groupedContribution;
  const meta = transactionMeta(transaction);
  const modalRef = useRef<HTMLElement>(null);

  useModalEscape(onClose);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-zinc-950/55 px-4 py-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="public-transaction-detail-title"
        className="max-h-[92vh] w-full max-w-[420px] overflow-y-auto rounded-2xl bg-cover bg-top shadow-2xl"
        style={{ backgroundImage: "url('/transaction-devas-bg-v2.jpg')" }}
      >
        <div className="relative bg-gradient-to-b from-amber-50/10 to-amber-100/25 px-6 pb-8 pt-6 text-center text-amber-950">
          <button
            type="button"
            onClick={onClose}
            data-export-exclude="true"
            aria-label="Đóng chi tiết giao dịch"
            className="absolute right-4 top-4 rounded-full bg-amber-950/20 p-1.5 text-white shadow-sm hover:bg-amber-950/30"
          >
            <X className="h-5 w-5" />
          </button>
          <Image
            src="/parami-logo.png"
            alt="Logo Pāramī Group"
            width={72}
            height={72}
            className="mx-auto h-16 w-16 rounded-full border-2 border-white/80 object-cover shadow-lg shadow-amber-950/20"
          />
          <p id="public-transaction-detail-title" className="mt-3 text-sm font-semibold text-amber-950 drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
            Chi tiết giao dịch
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-amber-950 drop-shadow-[0_1px_1px_rgba(255,255,255,0.95)]">
            {money(meta.amount)}
          </p>
          <span className="mt-3 inline-flex rounded-full bg-white/65 px-3 py-1 text-xs font-semibold text-amber-950 shadow-sm backdrop-blur-[1px]">
            {transaction.isRefund ? "Hoàn tiền" : transaction.creditAmount > 0 ? "Tiền vào" : "Tiền ra"}
          </span>
        </div>

        <div className="bg-amber-50/75 px-6 py-5">
          <dl className="space-y-4 text-sm">
            <PublicDetailRow label="Ngày giao dịch" value={transactionDateTime(transaction.transactionDate)} />
            <PublicDetailRow label="Mã giao dịch" value={transaction.transactionCode} mono />
            <PublicDetailRow label="Nội dung" value={redactPhoneNumbers(transaction.description)} stacked highlighted />
            <PublicDetailRow label="Thiện pháp" value={campaignCode} />
          </dl>

          {batch ? (
            <div className="mt-5 border-t border-dashed border-amber-900/15 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-950/55">
                {batch.title} · {batch.entries.length.toLocaleString("vi-VN")} người
              </p>
              {batch.note ? <p className="mt-2 text-xs leading-5 text-amber-950/65">{redactPhoneNumbers(batch.note)}</p> : null}
              <div className="mt-3 space-y-2">
                {batch.entries.map((entry, index) => (
                  <div key={entry.id} className="flex items-start justify-between gap-4 rounded-lg bg-white/45 px-3 py-2 text-sm">
                    <div className="min-w-0">
                      <span className="mr-2 text-xs text-amber-950/45">{index + 1}.</span>
                      <span className="break-words font-medium text-amber-950">{redactPhoneNumbers(entry.donorName)}</span>
                      {entry.note ? <p className="mt-1 text-xs text-amber-950/55">{redactPhoneNumbers(entry.note)}</p> : null}
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-amber-950">{money(entry.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <p className="mt-5 border-t border-dashed border-zinc-200 pt-4 text-center text-[11px] text-zinc-400">
            Ảnh đối soát giao dịch • Parami
          </p>
          <TransactionImageActions modalRef={modalRef} transactionCode={transaction.transactionCode} />
        </div>
      </section>
    </div>
  );
}

function PublicDetailRow({
  label,
  value,
  mono = false,
  stacked = false,
  highlighted = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  stacked?: boolean;
  highlighted?: boolean;
}) {
  if (highlighted) {
    return (
      <div className="rounded-xl border-2 border-amber-500/45 bg-white/80 px-4 py-3 shadow-md shadow-amber-950/10 ring-1 ring-white/70">
        <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-800">{label}</dt>
        <dd className="mt-2 whitespace-pre-wrap break-words text-left text-base font-bold leading-7 text-amber-950">
          {value}
        </dd>
      </div>
    );
  }

  return (
    <div className={stacked ? "space-y-1.5" : "flex items-start justify-between gap-5"}>
      <dt className="shrink-0 text-zinc-500">{label}</dt>
      <dd className={`${stacked ? "whitespace-pre-wrap break-words text-left leading-6" : "break-all text-right"} font-medium text-zinc-900 ${mono ? "font-mono text-xs" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

function transactionMeta(transaction: PublicCampaignTransaction) {
  if (transaction.creditAmount > 0) {
    return {
      label: transaction.isRefund ? "Hoàn tiền" : transaction.groupedContribution ? "Hùn phước nộp gộp" : "Hùn phước",
      amount: transaction.creditAmount,
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      amountClassName: "text-zinc-950",
    };
  }

  return {
    label: "Cúng dường",
    amount: transaction.debitAmount,
    className: "border-red-200 bg-red-50 text-red-700",
    amountClassName: "text-red-700",
  };
}

function compareTransactionNewestFirst(left: PublicCampaignTransaction, right: PublicCampaignTransaction) {
  const dateDifference = new Date(right.transactionDate).getTime() - new Date(left.transactionDate).getTime();
  if (dateDifference !== 0) {
    return dateDifference;
  }

  const createdAtDifference = new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  if (createdAtDifference !== 0) {
    return createdAtDifference;
  }

  return (right.statementRow ?? 0) - (left.statementRow ?? 0);
}

function money(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function monthLabel(value: string) {
  const [year, month] = value.split("-");
  return `Tháng ${month}/${year}`;
}

function transactionDateTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

function DonationGuide({ code }: { code: string }) {
  const qr = process.env.NEXT_PUBLIC_DONATION_QR;
  const account = "988236750";
  const [name, setName] = useState("");
  const [feedback, setFeedback] = useState("");
  const content = name.trim() ? `${name.trim()} ${code}` : `TÊN + ${code}`;

  async function copy(value: string, message: string) {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback(message);
    } catch {
      setFeedback("Vui lòng chọn và sao chép thủ công.");
    }
  }

  const buttonClass = "rounded-lg bg-emerald-800 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-50";
  return (
    <section className="rounded-2xl border border-emerald-900/10 bg-white p-4 text-sm text-stone-800 shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold text-emerald-950">Hướng dẫn hùn phước</h2>
      <div className={`mt-4 grid items-center gap-5 md:grid-cols-2 ${qr ? "lg:grid-cols-[14rem_1fr_1fr]" : ""}`}>
        {qr && (
          <a href={qr} target="_blank" rel="noopener noreferrer" className="mx-auto md:col-span-2 lg:col-span-1" aria-label="Mở mã QR VIB kích thước đầy đủ">
            <Image src={qr} unoptimized width={224} height={224} alt={`Mã QR VIB nhận hùn phước vào tài khoản ${account}`} className="h-auto w-56 max-w-full" />
          </a>
        )}
        <dl className="space-y-3">
          <div>
            <dt className="text-stone-600">Ngân hàng</dt>
            <dd><strong>VIB</strong> – Ngân hàng Thương mại Cổ phần Quốc tế Việt Nam</dd>
          </div>
          <div>
            <dt className="text-stone-600">Số tài khoản</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-3">
              <strong className="select-all text-xl tracking-wide text-emerald-900">{account}</strong>
              <button type="button" className={buttonClass} onClick={() => copy(account, "Đã sao chép số tài khoản.")}>Sao chép STK</button>
            </dd>
          </div>
          <div><dt className="text-stone-600">Chủ tài khoản</dt><dd className="font-semibold">Vu Hoang Chien</dd></div>
        </dl>
        <div className="min-w-0 rounded-xl bg-emerald-50 p-4">
          <h3 className="font-semibold text-emerald-950">Nội dung chuyển khoản</h3>
          <p className="my-2 select-all break-words text-lg font-semibold text-emerald-900">{content}</p>
          <label className="block">
            Nhập tên thí chủ để tạo nội dung chuyển khoản
            <input className="my-2 w-full rounded-lg border border-emerald-900/20 bg-white px-3 py-2 text-base" placeholder="Ví dụ Nguyễn Văn An" value={name} onChange={(event) => {
              setName(event.target.value);
              setFeedback("");
            }} />
          </label>
          <button type="button" className={buttonClass} disabled={!name.trim()} onClick={() => copy(content, "Đã sao chép nội dung chuyển khoản.")}>Sao chép nội dung</button>
        </div>
      </div>
      <p role="status" className="mt-2 text-emerald-900 empty:hidden">{feedback}</p>
    </section>
  );
}
