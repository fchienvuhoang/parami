import type { BankWorkspace } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import { decimalToNumber } from "@/lib/money";

export async function getRefunds(workspace: BankWorkspace, campaignId?: string) {
  const rows = await getPrisma().bankTransaction.findMany({
    where: { workspace, isRefund: true, ...(campaignId ? {
      OR: [{ campaignId }, { allocations: { some: { campaignId } } }],
    } : {}) },
    select: { campaignId: true, creditAmount: true, allocations: { select: { campaignId: true, amount: true } } },
  });
  const amounts = new Map<string, number>();
  let total = 0;
  function add(id: string, amount: number) {
    amounts.set(id, (amounts.get(id) ?? 0) + amount);
  }
  for (const row of rows) {
    const credit = decimalToNumber(row.creditAmount);
    total += credit;
    if (row.campaignId) add(row.campaignId, credit);
    else for (const part of row.allocations) add(part.campaignId, decimalToNumber(part.amount));
  }
  return { total, forCampaign: (id: string) => amounts.get(id) ?? 0 };
}
