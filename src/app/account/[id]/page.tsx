import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { CUSTOMER_COOKIE, readOrders } from "@/lib/customerStore";
import { formatToman } from "@/lib/data";

export default async function InvoicePage(props: PageProps<"/account/[id]">) {
  const { id } = await props.params;
  const store = await cookies();
  const phone = store.get(CUSTOMER_COOKIE)?.value;
  if (!phone) redirect("/login");

  const order = readOrders().find((o) => o.id === id && o.customerPhone === phone);
  if (!order) notFound();

  const statusInfo = {
    paid: { label: "پرداخت‌شده (موفق)", badge: "bg-emerald-100 text-emerald-800" },
    pending: { label: "در انتظار پرداخت", badge: "bg-amber-100 text-amber-800" },
    confirmed: { label: "تأییدشده", badge: "bg-blue-100 text-blue-800" },
    shipped: { label: "ارسال‌شده", badge: "bg-purple-100 text-purple-800" },
    delivered: { label: "تحویل‌شده", badge: "bg-slate-100 text-slate-800" },
    failed: { label: "ناموفق / لغوشده", badge: "bg-rose-100 text-rose-800" },
  }[order.status] || { label: order.status, badge: "bg-latte text-espresso" };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/account" className="text-sm font-bold text-caramel-dark">← بازگشت به حساب</Link>

      {order.status === "paid" && (
        <div className="mt-4 rounded-2xl bg-emerald-50 p-5 border border-emerald-200 text-emerald-900">
          <div className="font-extrabold text-base flex items-center gap-2">
            <span className="text-xl">✓</span> پرداخت اینترنتی با موفقیت تأیید شد
          </div>
          <div className="mt-2 text-sm space-y-1">
            {order.paymentRefId && (
              <div>کد رهگیری بانکی (شاپرک): <b dir="ltr" className="font-mono text-base">{order.paymentRefId}</b></div>
            )}
            {order.paymentCardPan && (
              <div>کارت پرداخت‌کننده: <span dir="ltr">{order.paymentCardPan}</span></div>
            )}
            {order.paidAt && (
              <div>زمان پرداخت: {new Date(order.paidAt).toLocaleString("fa-IR")}</div>
            )}
          </div>
        </div>
      )}

      {order.status === "failed" && (
        <div className="mt-4 rounded-2xl bg-rose-50 p-5 border border-rose-200 text-rose-900">
          <div className="font-extrabold text-base flex items-center gap-2">
            <span className="text-xl">✕</span> پرداخت ناموفق بود یا تراکنش لغو شد
          </div>
          <p className="mt-2 text-xs leading-6 text-rose-800">
            در صورت کسر وجه از حساب شما، مبلغ طبق ضوابط شاپرک حداکثر ظرف ۷۲ ساعت کاری به حساب عودت داده می‌شود.
          </p>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-latte bg-white p-6">
        <div className="flex flex-wrap justify-between gap-4">
          <h1 className="text-xl font-extrabold">فاکتور سفارش</h1>
          <span dir="ltr" className="rounded-lg bg-latte px-3 py-1 font-bold">{order.invoiceNo}</span>
        </div>
        <div className="mt-4 grid gap-2 text-sm">
          <div>نام گیرنده: {order.customerName}</div>
          <div>تلفن تماس: <span dir="ltr">{order.customerPhone}</span></div>
          <div>نشانی ارسال: {order.address}</div>
          {order.email && <div>ایمیل: <span dir="ltr">{order.email}</span></div>}
          <div>تاریخ ثبت: {new Date(order.createdAt).toLocaleString("fa-IR")}</div>
          <div className="flex items-center gap-2">
            <span>وضعیت:</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusInfo.badge}`}>
              {statusInfo.label}
            </span>
          </div>
          {order.paymentRefId && (
            <div>کد رهگیری شاپرک: <span dir="ltr" className="font-mono font-bold">{order.paymentRefId}</span></div>
          )}
        </div>
        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-latte text-start text-xs text-taiga">
              <th className="py-2 text-start">محصول</th>
              <th className="py-2">تعداد</th>
              <th className="py-2 text-end">مبلغ</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((it) => (
              <tr key={it.slug} className="border-b border-latte/60">
                <td className="py-3">{it.name}</td>
                <td className="py-3 text-center">{it.qty}</td>
                <td className="py-3 text-end">{formatToman(it.price * it.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><span>جمع کالاها</span><b>{formatToman(order.total)}</b></div>
          <div className="flex justify-between"><span>ارسال</span><b>{order.shipping === 0 ? "رایگان" : formatToman(order.shipping)}</b></div>
          <div className="flex justify-between border-t border-dashed border-sand pt-2 text-base"><b>قابل پرداخت</b><b className="text-caramel-dark">{formatToman(order.grandTotal)}</b></div>
        </div>
        <button onClick={() => window.print()} className="mt-6 w-full rounded-xl border border-sand py-3 font-bold print:hidden">چاپ فاکتور</button>
      </div>
    </div>
  );
}
