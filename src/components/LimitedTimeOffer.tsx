"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { toFaDigits, formatTomanFa } from "./admin/OrderInvoice";
import { useCart } from "@/components/CartProvider";

interface LimitedTimeOfferProps {
  title?: string;
  subtitle?: string;
  slug?: string;
  image?: string;
  originalPrice?: number;
  salePrice?: number;
  intensity?: number;
  cupType?: string;
  endHours?: number; // hours from now
}

export default function LimitedTimeOffer({
  title = "کپسول نسپرسو ایسپیراتزیونه پالرمو کازار (Kazaar)",
  subtitle = "روست بسیار تیره و تلخی غلیظ با گیرایی فوق‌العاده — بسته ۱۰ عددی اورجینال",
  slug = "palermo-kazaar",
  image = "/images/products/sleeves/kazaar-sleeve.png",
  originalPrice = 2550000,
  salePrice = 2170000,
  intensity = 12,
  cupType = "ریسترتو / اسپرسو",
  endHours = 18,
}: LimitedTimeOfferProps) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  // Countdown timer
  const [timeLeft, setTimeLeft] = useState({ hours: endHours, minutes: 45, seconds: 30 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: 59, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const discountPercent = Math.round(((originalPrice - salePrice) / originalPrice) * 100);

  function handleAddToCart() {
    add(slug, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <section className="my-10 overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-br from-cream via-white to-amber-50/40 p-6 shadow-sm sm:p-8">
      <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
        {/* Right / Content */}
        <div className="flex-1 space-y-4 text-right">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 text-xs font-black text-white animate-pulse">
              🔥 پیشنهاد ویژه روز
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              تعداد محدود در انبار مشهد
            </span>
          </div>

          <h2 className="text-xl font-black text-espresso sm:text-2xl">{title}</h2>
          <p className="text-xs leading-6 text-taiga sm:text-sm">{subtitle}</p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-taiga">
            <span className="rounded-lg bg-latte/60 px-2.5 py-1">گیرایی (شدت): <strong>{toFaDigits(intensity)}/۱۳</strong></span>
            <span className="rounded-lg bg-latte/60 px-2.5 py-1">سرو استاندارد: <strong>{cupType}</strong></span>
            <span className="rounded-lg bg-latte/60 px-2.5 py-1">اصالت: <strong>۱۰۰٪ اورجینال سوئیس</strong></span>
          </div>

          {/* Pricing & Add to cart */}
          <div className="flex flex-wrap items-baseline gap-3 pt-2">
            <span className="text-2xl font-black text-caramel sm:text-3xl">
              {formatTomanFa(salePrice)}
            </span>
            {originalPrice > salePrice && (
              <>
                <span className="text-sm text-taiga/70 line-through">
                  {formatTomanFa(originalPrice)}
                </span>
                <span className="rounded-md bg-red-100 px-2 py-0.5 text-xs font-black text-red-700">
                  {toFaDigits(discountPercent)}٪ تخفیف
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={handleAddToCart}
              className={`rounded-2xl px-6 py-3 text-sm font-bold shadow-md transition ${
                added
                  ? "bg-green-700 text-white"
                  : "bg-espresso text-white hover:bg-caramel"
              }`}
            >
              {added ? "✓ به سبد خرید اضافه شد" : "افزودن به سبد خرید"}
            </button>
            <Link
              href={`/products/${slug}`}
              className="rounded-2xl border border-latte bg-white px-5 py-3 text-sm font-bold text-espresso transition hover:bg-cream"
            >
              مشاهده جزئیات طعم
            </Link>
          </div>
        </div>

        {/* Center / Image */}
        <div className="relative flex h-52 w-52 items-center justify-center sm:h-64 sm:w-64">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-200/40 to-transparent blur-xl" />
          <Image
            src={image}
            alt={title}
            width={240}
            height={240}
            className="relative z-10 object-contain drop-shadow-xl transition duration-500 hover:scale-105"
          />
        </div>

        {/* Left / Countdown Timer Box */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-latte bg-white/90 p-5 shadow-sm min-w-[200px]">
          <span className="text-xs font-bold text-taiga">فرصت باقیمانده تا پایان آفر:</span>
          <div className="mt-3 flex items-center gap-2 text-center" dir="ltr">
            <div className="flex flex-col items-center rounded-xl bg-cream px-3 py-2 min-w-[48px]">
              <span className="text-xl font-black text-espresso font-mono">
                {String(timeLeft.hours).padStart(2, "0")}
              </span>
              <span className="text-[10px] text-taiga">ساعت</span>
            </div>
            <span className="font-bold text-caramel">:</span>
            <div className="flex flex-col items-center rounded-xl bg-cream px-3 py-2 min-w-[48px]">
              <span className="text-xl font-black text-espresso font-mono">
                {String(timeLeft.minutes).padStart(2, "0")}
              </span>
              <span className="text-[10px] text-taiga">دقیقه</span>
            </div>
            <span className="font-bold text-caramel">:</span>
            <div className="flex flex-col items-center rounded-xl bg-cream px-3 py-2 min-w-[48px]">
              <span className="text-xl font-black text-caramel font-mono">
                {String(timeLeft.seconds).padStart(2, "0")}
              </span>
              <span className="text-[10px] text-taiga">ثانیه</span>
            </div>
          </div>
          <span className="mt-3 text-[11px] text-green-700 font-bold">
            ✓ ارسال در همان روز به سراسر کشور
          </span>
        </div>
      </div>
    </section>
  );
}
