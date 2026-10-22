"use client";

import React from "react";
import type { Order } from "@/lib/customerStore";

interface OrderInvoiceProps {
  order: Order;
  onClose?: () => void;
}

export function toFaDigits(val: string | number): string {
  const f = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(val).replace(/\d/g, (d) => f[parseInt(d, 10)]);
}

export function formatTomanFa(n: number): string {
  return toFaDigits(n.toLocaleString("fa-IR")) + " تومان";
}

export default function OrderInvoice({ order, onClose }: OrderInvoiceProps) {
  const fullAddress = [
    order.province && `استان ${order.province}`,
    order.city && `شهر ${order.city}`,
    order.address,
    order.postalCode && `کد پستی: ${order.postalCode}`,
  ]
    .filter(Boolean)
    .join(" - ");

  const dateStr = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm print:relative print:inset-auto print:block print:bg-white print:p-0">
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl print:max-h-none print:w-full print:max-w-none print:rounded-none print:p-8 print:shadow-none">
        {/* Controls - Hidden on Print */}
        <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-4 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-lg font-black text-espresso">پیش‌نمایش و چاپ فاکتور رسمی</span>
            <span className="rounded-md bg-caramel/10 px-2 py-0.5 text-xs font-bold text-caramel">
              A4 استاندارد
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-xl bg-espresso px-4 py-2 text-xs font-bold text-white transition hover:bg-black"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              چاپ فاکتور (Print)
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="rounded-xl border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100"
              >
                بستن
              </button>
            )}
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div className="border border-gray-300 p-6 print:border-none print:p-0">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-gray-800 pb-4">
            <div>
              <h1 className="text-xl font-black text-espresso">بنسو کافی (Benso Coffee)</h1>
              <p className="mt-1 text-xs text-gray-600">فروشگاه و شوروم تخصصی کپسول و اکسسوری نسپرسو</p>
              <p className="text-[11px] text-gray-500">مشهد، بلوار سجاد | تلفن پشتیبانی: ۰۹۱۲۳۴۵۶۷۸۹</p>
            </div>
            <div className="text-left text-xs space-y-1">
              <div className="text-sm font-black text-espresso">فاکتور فروش کالا</div>
              <div><span className="text-gray-500">شماره فاکتور: </span><strong className="font-mono text-espresso">{order.invoiceNo}</strong></div>
              <div><span className="text-gray-500">تاریخ ثبت: </span><span>{dateStr}</span></div>
              <div><span className="text-gray-500">وضعیت پرداخت: </span>
                <span className={order.status === "paid" ? "font-bold text-green-700" : "font-bold text-amber-700"}>
                  {order.status === "paid" ? "پرداخت شده (شاپرک)" : "در انتظار پرداخت"}
                </span>
              </div>
            </div>
          </div>

          {/* Customer & Delivery Box */}
          <div className="mt-4 grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4 text-xs">
            <div>
              <h3 className="font-bold text-gray-800 border-b border-gray-200 pb-1 mb-2">مشخصات خریدار</h3>
              <p><span className="text-gray-500">نام و نام خانوادگی: </span><strong>{order.customerName}</strong></p>
              <p className="mt-1"><span className="text-gray-500">شماره تماس: </span><span dir="ltr">{order.customerPhone}</span></p>
              {order.email && <p className="mt-1"><span className="text-gray-500">ایمیل: </span><span dir="ltr">{order.email}</span></p>}
            </div>
            <div>
              <h3 className="font-bold text-gray-800 border-b border-gray-200 pb-1 mb-2">نشانی تحویل مرسوله</h3>
              <p><span className="text-gray-500">آدرس: </span>{fullAddress || "ثبت نشده"}</p>
              {order.postalCode && (
                <p className="mt-1"><span className="text-gray-500">کد پستی: </span><strong dir="ltr">{order.postalCode}</strong></p>
              )}
            </div>
          </div>

          {/* Items Table */}
          <table className="mt-6 w-full border-collapse text-right text-xs">
            <thead>
              <tr className="border-b-2 border-gray-300 bg-gray-100 text-gray-700 font-bold">
                <th className="py-2.5 px-3 w-12 text-center">ردیف</th>
                <th className="py-2.5 px-3">نام و مشخصات کالا</th>
                <th className="py-2.5 px-3 w-20 text-center">تعداد</th>
                <th className="py-2.5 px-3 w-32 text-left">قیمت واحد</th>
                <th className="py-2.5 px-3 w-36 text-left">مبلغ کل</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((it, idx) => (
                <tr key={idx} className="border-b border-gray-200">
                  <td className="py-2.5 px-3 text-center text-gray-500">{toFaDigits(idx + 1)}</td>
                  <td className="py-2.5 px-3 font-medium text-gray-800">{it.name}</td>
                  <td className="py-2.5 px-3 text-center font-bold">{toFaDigits(it.qty)}</td>
                  <td className="py-2.5 px-3 text-left text-gray-600">{formatTomanFa(it.price)}</td>
                  <td className="py-2.5 px-3 text-left font-bold text-gray-900">{formatTomanFa(it.price * it.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals & Payment Details */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-gray-200 p-3 text-[11px] text-gray-600 space-y-1">
              <div className="font-bold text-gray-800">اطلاعات تراکنش بانکی</div>
              <div>شیوه پرداخت: {order.payMethod === "gateway" ? "درگاه پرداخت اینترنتی شاپرک (زرین‌پال)" : order.payMethod === "card" ? "کارت به کارت" : "پرداخت در محل"}</div>
              {order.paymentRefId && <div>شماره پیگیری شاپرک: <strong className="font-mono text-espresso">{order.paymentRefId}</strong></div>}
              {order.paymentCardPan && <div>شماره کارت خریدار: <span dir="ltr" className="font-mono">{order.paymentCardPan}</span></div>}
              {order.paidAt && <div>زمان تسویه: {new Date(order.paidAt).toLocaleTimeString("fa-IR")}</div>}
              <div className="pt-2 text-[10px] text-gray-500">
                * کلیه کپسول‌ها اورجینال، پلمپ شرکتی و با تاریخ انقضای معتبر ارائه می‌شوند.
              </div>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">مجموع اقلام:</span>
                <span>{formatTomanFa(order.total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">هزینه بسته‌بندی و ارسال:</span>
                <span>{order.shipping === 0 ? <strong className="text-green-700">رایگان</strong> : formatTomanFa(order.shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-300 pt-2 text-sm font-black text-espresso">
                <span>مبلغ نهایی پرداخت شده:</span>
                <span>{formatTomanFa(order.grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Footer Signature */}
          <div className="mt-8 flex items-end justify-between border-t border-gray-200 pt-4 text-xs text-gray-500">
            <div>
              <span>محل مهر و امضای فروشگاه بنسو کافی:</span>
              <div className="mt-8 h-12 w-32 border-b border-dashed border-gray-400"></div>
            </div>
            <div className="text-left text-[11px]">
              وبسایت: bensocoffee.com | bensocoffee.ir
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
