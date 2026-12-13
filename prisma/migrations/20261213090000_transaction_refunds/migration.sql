ALTER TABLE "BankTransaction" ADD COLUMN "isRefund" BOOLEAN NOT NULL DEFAULT false,
  ADD CONSTRAINT "refund_credit_only" CHECK (NOT "isRefund" OR ("creditAmount" > 0 AND "debitAmount" = 0));

WITH candidates AS (
  SELECT b.id FROM "BankTransaction" b JOIN "Campaign" c ON c.id = b."campaignId"
  WHERE b.workspace = 'VIB' AND lower(c.code) = 'tp141'
    AND b."normalizedDescription" ~ '(^| )hoan lai tien tp 141 con du( |$)'
    AND b."creditAmount" > 0 AND b."debitAmount" = 0
    AND NOT EXISTS (SELECT 1 FROM "GroupedContribution" g WHERE g."transactionId" = b.id)
)
UPDATE "BankTransaction" SET "isRefund" = true
WHERE id IN (SELECT id FROM candidates) AND (SELECT count(*) FROM candidates) = 1;
