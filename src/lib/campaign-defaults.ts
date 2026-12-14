export function nextCampaignDefaults(campaigns: { code: string }[]) {
  const lastNumber = campaigns.reduce((largest, campaign) => {
    const match = /^tp(\d+)$/i.exec(campaign.code.trim());
    const number = match ? Number(match[1]) : 0;
    return Number.isSafeInteger(number) ? Math.max(largest, number) : largest;
  }, 0);
  const nextNumber = lastNumber + 1;

  return {
    code: `TP${nextNumber}`,
    keywords: `thien phap ${nextNumber}\nthien phap tp${nextNumber}`,
  };
}
