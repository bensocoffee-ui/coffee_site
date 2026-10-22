import React from "react";

interface ShippingInfoCardProps {
  className?: string;
  variant?: "compact" | "full";
}

export default function ShippingInfoCard({ className = "", variant = "full" }: ShippingInfoCardProps) {
  if (variant === "compact") {
    return (
      <div className={`rounded-xl border border-latte bg-cream/50 p-3 text-xs ${className}`}>
        <div className="flex items-center gap-2 font-bold text-espresso">
          <span>🚀</span>
          <span>ارسال سریع و مطمئن بنسو کافی</span>
        </div>
        <p className="mt-1 text-[11px] leading-5 text-taiga">
          ارسال فوری همان‌روز در <strong>مشهد</strong> | ارسال سراسری با <strong>تیپاکس و پیشتاز</strong> (۲۴ تا ۴۸ ساعت)
        </p>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border border-latte bg-white p-5 shadow-sm ${className}`}>
      <div className="mb-3 flex items-center justify-between border-b border-latte pb-3">
        <h3 className="flex items-center gap-2 text-sm font-black text-espresso">
          <span className="text-base">📦</span>
          <span>شیوه و زمان‌بندی ارسال سفارشات</span>
        </h3>
        <span className="rounded-full bg-caramel/10 px-2.5 py-0.5 text-[11px] font-bold text-caramel">
          شوروم مرکزی مشهد
        </span>
      </div>

      <div className="grid gap-3 text-xs sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-xl bg-cream/40 p-3">
          <div className="text-xl">🛵</div>
          <div>
            <div className="font-bold text-espresso">سفارشات شهر مشهد</div>
            <div className="mt-0.5 text-[11px] text-taiga leading-relaxed">
              تحویل فوری با پیک اختصاصی در همان روز (ظرف ۲ الی ۴ ساعت کاری)
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-cream/40 p-3">
          <div className="text-xl">✈️</div>
          <div>
            <div className="font-bold text-espresso">سفارشات سایر شهرها</div>
            <div className="mt-0.5 text-[11px] text-taiga leading-relaxed">
              ارسال روزانه با تیپاکس اکسپرس و پست پیشتاز (تحویل ۲۴ تا ۴۸ ساعته)
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[11px] text-taiga">
        <span className="text-caramel">🛡️</span>
        <span>بسته‌بندی ویژه و محافظت‌شده جهت جلوگیری از هرگونه له‌شدگی جعبه‌ها و کپسول‌ها در مسیر حمل</span>
      </div>
    </div>
  );
}
