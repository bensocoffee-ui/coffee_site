import React from "react";
import { toFaDigits, formatTomanFa } from "./admin/OrderInvoice";

interface FreeShippingBarProps {
  currentAmount: number;
  threshold?: number;
  className?: string;
}

export default function FreeShippingBar({
  currentAmount,
  threshold = 20000000,
  className = "",
}: FreeShippingBarProps) {
  const diff = threshold - currentAmount;
  const isFree = diff <= 0;
  const pct = Math.min(100, Math.max(0, Math.round((currentAmount / threshold) * 100)));

  return (
    <div className={`rounded-xl border border-latte bg-cream/60 p-3 text-xs ${className}`}>
      <div className="flex items-center justify-between font-bold">
        {isFree ? (
          <span className="flex items-center gap-1.5 text-green-700">
            <span>🎉</span>
            <span>ارسال این سفارش برای شما <strong>کاملاً رایگان</strong> است!</span>
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-espresso">
            <span>🚚</span>
            <span>
              فقط <strong>{formatTomanFa(diff)}</strong> دیگر تا <strong className="text-caramel">ارسال رایگان</strong>
            </span>
          </span>
        )}
        <span className="font-mono text-[11px] text-taiga">{toFaDigits(pct)}٪</span>
      </div>

      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-latte/70">
        <div
          className={`h-full transition-all duration-500 rounded-full ${
            isFree ? "bg-green-600" : "bg-gradient-to-l from-caramel to-amber-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
