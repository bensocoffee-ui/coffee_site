"use client";

import React, { useEffect, useState, useMemo } from "react";
import type { Order } from "@/lib/customerStore";
import OrderInvoice, { toFaDigits, formatTomanFa } from "./OrderInvoice";
import OrderShippingLabel from "./OrderShippingLabel";

export default function OrdersTab() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [activeInvoice, setActiveInvoice] = useState<Order | null>(null);
  const [activeShippingLabel, setActiveShippingLabel] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      if (res.ok && data.ok) {
        setOrders(data.orders || []);
      } else {
        setError(data.error || "خطا در دریافت لیست سفارش‌ها");
      }
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(orderId: string, newStatus: Order["status"]) {
    setUpdatingId(orderId);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
      } else {
        alert(data.error || "خطا در بروزرسانی وضعیت");
      }
    } catch {
      alert("خطا در شبکه");
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        o.invoiceNo.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q) ||
        (o.address && o.address.toLowerCase().includes(q))
      );
    });
  }, [orders, search, statusFilter]);

  const stats = useMemo(() => {
    const totalCount = orders.length;
    const paidCount = orders.filter((o) => o.status === "paid").length;
    const pendingCount = orders.filter((o) => o.status === "pending").length;
    const shippedCount = orders.filter((o) => o.status === "shipped").length;
    const totalSales = orders
      .filter((o) => o.status === "paid" || o.status === "shipped" || o.status === "delivered")
      .reduce((sum, o) => sum + o.grandTotal, 0);

    return { totalCount, paidCount, pendingCount, shippedCount, totalSales };
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-latte bg-white p-4 shadow-sm">
          <div className="text-xs text-taiga">کل سفارشات</div>
          <div className="mt-1 text-2xl font-black text-espresso">{toFaDigits(stats.totalCount)}</div>
        </div>
        <div className="rounded-2xl border border-green-100 bg-green-50/50 p-4 shadow-sm">
          <div className="text-xs text-green-700">پرداخت شده شاپرک</div>
          <div className="mt-1 text-2xl font-black text-green-700">{toFaDigits(stats.paidCount)}</div>
        </div>
        <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4 shadow-sm">
          <div className="text-xs text-blue-700">ارسال شده (تیپاکس/پست)</div>
          <div className="mt-1 text-2xl font-black text-blue-700">{toFaDigits(stats.shippedCount)}</div>
        </div>
        <div className="rounded-2xl border border-caramel/20 bg-latte/40 p-4 shadow-sm">
          <div className="text-xs text-espresso">مجموع فروش نهایی</div>
          <div className="mt-1 text-lg font-black text-caramel">{formatTomanFa(stats.totalSales)}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-latte bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="جستجو با نام، شماره همراه، کد فاکتور..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-latte px-4 py-2 text-sm outline-none focus:border-caramel"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-latte bg-white px-3 py-2 text-xs font-bold text-espresso outline-none focus:border-caramel"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="paid">پرداخت شده</option>
            <option value="shipped">ارسال شده</option>
            <option value="pending">در انتظار پرداخت</option>
            <option value="delivered">تحویل شده</option>
            <option value="failed">ناموفق</option>
          </select>
          <button
            onClick={loadOrders}
            className="rounded-xl border border-latte px-3 py-2 text-xs font-medium text-taiga transition hover:bg-latte/50"
          >
            🔄 تازه‌سازی
          </button>
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="py-12 text-center text-sm text-taiga">در حال بارگذاری لیست سفارش‌ها...</div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 p-4 text-center text-sm text-red-600">{error}</div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-latte bg-white p-12 text-center text-sm text-taiga">
          هیچ سفارشی مطابق جستجو یافت نشد.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-latte bg-white shadow-sm">
          <table className="w-full text-right text-xs">
            <thead className="border-b border-latte bg-cream text-espresso font-bold">
              <tr>
                <th className="p-3.5">شماره فاکتور</th>
                <th className="p-3.5">تاریخ ثبت</th>
                <th className="p-3.5">مشتری</th>
                <th className="p-3.5">اقلام سفارش</th>
                <th className="p-3.5">مبلغ کل</th>
                <th className="p-3.5">وضعیت</th>
                <th className="p-3.5 text-center">عملیات انبار و چاپ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-latte">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-latte/20 transition">
                  <td className="p-3.5 font-mono font-bold text-espresso">{o.invoiceNo}</td>
                  <td className="p-3.5 text-taiga">
                    {new Date(o.createdAt).toLocaleDateString("fa-IR")}
                  </td>
                  <td className="p-3.5">
                    <div className="font-bold text-espresso">{o.customerName}</div>
                    <div dir="ltr" className="font-mono text-[11px] text-taiga text-right">{o.customerPhone}</div>
                  </td>
                  <td className="p-3.5">
                    <div className="max-w-[220px] truncate text-gray-700" title={o.items.map((i) => `${i.name} (${i.qty})`).join("، ")}>
                      {o.items.map((i) => `${i.name} ×${toFaDigits(i.qty)}`).join(" | ")}
                    </div>
                  </td>
                  <td className="p-3.5 font-bold text-espresso">
                    {formatTomanFa(o.grandTotal)}
                  </td>
                  <td className="p-3.5">
                    <select
                      value={o.status}
                      disabled={updatingId === o.id}
                      onChange={(e) => updateStatus(o.id, e.target.value as Order["status"])}
                      className={`rounded-lg px-2 py-1 text-[11px] font-bold outline-none cursor-pointer border ${
                        o.status === "paid"
                          ? "bg-green-50 text-green-700 border-green-200"
                          : o.status === "shipped"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : o.status === "delivered"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : o.status === "pending"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-gray-100 text-gray-700 border-gray-200"
                      }`}
                    >
                      <option value="pending">در انتظار پرداخت</option>
                      <option value="paid">پرداخت شده (شاپرک)</option>
                      <option value="shipped">ارسال شده (تیپاکس/پست)</option>
                      <option value="delivered">تحویل داده شده</option>
                      <option value="failed">ناموفق / لغو شده</option>
                    </select>
                  </td>
                  <td className="p-3.5 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => setActiveInvoice(o)}
                        className="flex items-center gap-1 rounded-lg bg-latte px-2.5 py-1 text-[11px] font-bold text-espresso transition hover:bg-caramel hover:text-white"
                        title="مشاهده و چاپ فاکتور رسمی A4"
                      >
                        📄 فاکتور
                      </button>
                      <button
                        onClick={() => setActiveShippingLabel(o)}
                        className="flex items-center gap-1 rounded-lg bg-cream px-2.5 py-1 text-[11px] font-bold text-espresso transition hover:bg-black hover:text-white"
                        title="چاپ لیبل پستی و کپی اطلاعات برای تیپاکس"
                      >
                        🏷️ لیبل پست
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Invoice Modal */}
      {activeInvoice && (
        <OrderInvoice order={activeInvoice} onClose={() => setActiveInvoice(null)} />
      )}

      {/* Shipping Label Modal */}
      {activeShippingLabel && (
        <OrderShippingLabel order={activeShippingLabel} onClose={() => setActiveShippingLabel(null)} />
      )}
    </div>
  );
}
