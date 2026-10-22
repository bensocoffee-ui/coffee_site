"use client";

import React, { useState } from "react";
import type { Order } from "@/lib/customerStore";
import { toFaDigits } from "./OrderInvoice";

interface OrderShippingLabelProps {
  order: Order;
  onClose?: () => void;
}

export default function OrderShippingLabel({ order, onClose }: OrderShippingLabelProps) {
  const [copied, setCopied] = useState(false);

  const fullAddress = [
    order.province && `استان ${order.province}`,
    order.city && `شهر ${order.city}`,
    order.address,
  ]
    .filter(Boolean)
    .join("، ");

  const totalQty = order.items.reduce((sum, it) => sum + it.qty, 0);

  function copyForCourier() {
    const text = `گیرنده: ${order.customerName}
همراه: ${order.customerPhone}
استان: ${order.province || "مشهد/خراسان"}
شهر: ${order.city || "مشهد"}
نشانی: ${order.address}
کد پستی: ${order.postalCode || "---"}
تعداد کالا: ${totalQty} بسته (فاکتور: ${order.invoiceNo})`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm print:relative print:inset-auto print:block print:bg-white print:p-0">
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl print:max-h-none print:w-full print:max-w-none print:rounded-none print:p-4 print:shadow-none">
        {/* Controls - Hidden on Print */}
        <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-espresso">لیبل پستی و بارنامه (تیپاکس / پست)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copyForCourier}
              className="flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-200"
            >
              {copied ? "✓ کپی شد!" : "📋 کپی مشخصات جهت تیپاکس"}
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1 rounded-xl bg-espresso px-3 py-1.5 text-xs font-bold text-white transition hover:bg-black"
            >
              🖨️ پرینت برچسب
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="rounded-xl border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* The Shipping Label (10x15 standard format) */}
        <div className="rounded-xl border-2 border-dashed border-gray-400 p-4 font-sans text-xs print:border-2 print:border-black print:p-4">
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b-2 border-black pb-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black">مرسوله پستی / تیپاکس</span>
              <span className="rounded border border-black px-1.5 py-0.5 text-[10px] font-bold">بنسو کافی</span>
            </div>
            <div className="text-left font-mono text-[11px]">
              <div>فاکتور: <strong>{order.invoiceNo}</strong></div>
              <div>بسته‌ها: {toFaDigits(totalQty)} اسلیو</div>
            </div>
          </div>

          {/* Sender Details */}
          <div className="mt-3 border-b border-gray-300 pb-2">
            <span className="text-[10px] font-bold text-gray-500">فرستنده:</span>
            <div className="font-bold text-gray-800">فروشگاه تخصصی قهوه و نسپرسو بنسو (Benso Coffee)</div>
            <div className="text-[11px] text-gray-600">مشهد، بلوار سجاد | تماس: ۰۹۱۲۳۴۵۶۷۸۹</div>
          </div>

          {/* Receiver Details (Highlighted) */}
          <div className="mt-3 rounded-lg bg-gray-50 p-3 border border-gray-200 print:bg-white print:border-black">
            <span className="text-[10px] font-bold text-gray-500">گیرنده:</span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-sm font-black text-gray-900">{order.customerName}</span>
              <span dir="ltr" className="font-mono text-sm font-bold text-espresso">{order.customerPhone}</span>
            </div>

            <div className="mt-2 text-xs leading-relaxed text-gray-800">
              <span className="font-bold">نشانی مقصد: </span>
              {fullAddress || "ثبت نشده"}
            </div>

            {order.postalCode && (
              <div className="mt-2 flex items-center justify-between border-t border-gray-300 pt-2 font-mono">
                <span className="text-[11px] font-bold text-gray-600">کد پستی ۱۰ رقمی:</span>
                <span dir="ltr" className="text-base font-black tracking-widest text-black">
                  {order.postalCode}
                </span>
              </div>
            )}
          </div>

          {/* Barcode & Courier Instructions */}
          <div className="mt-4 flex items-center justify-between border-t border-black pt-3">
            <div>
              <div className="text-[10px] text-gray-600">نوع ارسال: پست پیشتاز / تیپاکس اکسپرس</div>
              <div className="text-[10px] font-bold text-espresso">«کالای شکستنی و آسیب‌پذیر - با احتیاط حمل شود»</div>
            </div>
            <div className="text-center font-mono">
              <div className="text-[9px] text-gray-400">شناسه سیستم</div>
              <div className="rounded bg-black px-2 py-0.5 text-[10px] font-bold text-white tracking-widest">
                {order.id.slice(0, 10).toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
