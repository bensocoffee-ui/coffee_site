"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { formatToman } from "@/lib/data";
import { PROVINCES, getCitiesByProvince } from "@/lib/iranProvinces";
import { normalizeDigits } from "@/lib/normalizePhone";
import { Suspense } from "react";

type Order = {
  id: string;
  invoiceNo: string;
  customerName: string;
  address: string;
  items: { slug: string; name: string; price: number; qty: number }[];
  total: number;
  shipping: number;
  grandTotal: number;
  status: string;
  createdAt: string;
};

type CustomerProfile = {
  fullName: string;
  phone: string;
  address: string;
  province?: string;
  city?: string;
  postalCode?: string;
  email?: string;
};

function AccountInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editFullName, setEditFullName] = useState("");
  const [editProvince, setEditProvince] = useState("خراسان رضوی");
  const [editCity, setEditCity] = useState("مشهد");
  const [editAddress, setEditAddress] = useState("");
  const [editPostalCode, setEditPostalCode] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editError, setEditError] = useState("");
  const [editSaved, setEditSaved] = useState(false);
  const [editSaving, setEditSaving] = useState(false);

  const editCities = getCitiesByProvince(editProvince);

  function handleEditProvinceChange(newProv: string) {
    setEditProvince(newProv);
    const cities = getCitiesByProvince(newProv);
    if (cities.length > 0) setEditCity(cities[0]);
  }

  function startEdit() {
    if (!customer) return;
    setEditFullName(customer.fullName);
    setEditProvince(customer.province || "خراسان رضوی");
    setEditCity(customer.city || "مشهد");
    setEditAddress(customer.address);
    setEditPostalCode(customer.postalCode || "");
    setEditEmail(customer.email || "");
    setEditError("");
    setEditSaved(false);
    setEditing(true);
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setEditError("");
    setEditSaved(false);
    const cleanPostal = normalizeDigits(editPostalCode);
    if (!/^\d{10}$/.test(cleanPostal)) {
      setEditError("کد پستی ۱۰ رقمی معتبر وارد کنید.");
      return;
    }
    setEditSaving(true);
    const res = await fetch("/api/customer/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: editFullName,
        province: editProvince,
        city: editCity,
        address: editAddress,
        postalCode: cleanPostal,
        email: editEmail || undefined,
      }),
    });
    const j = await res.json().catch(() => ({}));
    setEditSaving(false);
    if (!res.ok || !j.ok) {
      setEditError(j.error || "خطا در ذخیره مشخصات");
      return;
    }
    setCustomer(j.customer);
    setEditSaved(true);
    setEditing(false);
  }

  useEffect(() => {
    fetch("/api/customer/me").then((r) => r.json()).then((j) => {
      if (!j.ok) { router.push("/login"); return; }
      setCustomer(j.customer);
    });
    fetch("/api/customer/orders").then((r) => r.json()).then((j) => {
      if (j.ok) setOrders(j.orders);
      setLoading(false);
    });
  }, [router]);

  async function logout() {
    await fetch("/api/customer/logout", { method: "POST" });
    router.push("/");
  }

  if (loading) return <div className="mx-auto max-w-5xl px-4 py-10">در حال بارگذاری...</div>;
  if (!customer) return null;

  const newInvoice = sp.get("new");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">حساب کاربری</h1>
          <p className="mt-1 text-sm text-taiga">{customer.fullName} — {customer.phone}</p>
        </div>
        <button onClick={logout} className="rounded-xl border border-sand bg-white px-4 py-2 text-sm font-bold">خروج</button>
      </div>

      {newInvoice && (
        <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm font-bold text-emerald-800">
          ✓ سفارش شما ثبت شد — شماره فاکتور: <span dir="ltr">{newInvoice}</span>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <h2 className="font-extrabold">سفارش‌ها و فاکتورها</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-taiga">هنوز سفارشی ثبت نکرده‌اید.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {orders.map((o) => (
                <Link key={o.id} href={`/account/${o.id}`} className="block rounded-2xl border border-latte bg-white p-4 transition hover:border-caramel">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="font-bold" dir="ltr">{o.invoiceNo}</span>
                    <span className="text-xs text-taiga">{new Date(o.createdAt).toLocaleDateString("fa-IR")}</span>
                  </div>
                  <div className="mt-2 text-xs text-taiga">{o.items.length} قلم — {formatToman(o.grandTotal)}</div>
                  <div className="mt-1 text-xs">
                    <span className={`rounded-full px-2.5 py-0.5 font-bold ${
                      o.status === "paid" ? "bg-emerald-100 text-emerald-800" :
                      o.status === "pending" ? "bg-amber-100 text-amber-800" :
                      o.status === "failed" ? "bg-rose-100 text-rose-800" :
                      "bg-latte text-espresso"
                    }`}>
                      {o.status === "paid" ? "پرداخت‌شده (موفق)" :
                       o.status === "pending" ? "در انتظار پرداخت" :
                       o.status === "failed" ? "ناموفق / لغوشده" :
                       o.status === "confirmed" ? "تأییدشده" :
                       o.status === "shipped" ? "ارسال‌شده" :
                       o.status === "delivered" ? "تحویل‌شده" : o.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="rounded-2xl border border-latte bg-white p-5">
          <h3 className="font-bold">اطلاعات حساب</h3>
          {editing ? (
            <form onSubmit={saveProfile} className="mt-3 space-y-3 text-sm">
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-espresso">نام و نام خانوادگی *</span>
                <input
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full rounded-xl border border-latte px-3 py-2.5 text-sm outline-none focus:border-caramel"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-espresso">استان *</span>
                  <select
                    value={editProvince}
                    onChange={(e) => handleEditProvinceChange(e.target.value)}
                    className="w-full rounded-xl border border-latte bg-white px-3 py-2.5 text-sm outline-none focus:border-caramel"
                  >
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-espresso">شهر *</span>
                  <select
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full rounded-xl border border-latte bg-white px-3 py-2.5 text-sm outline-none focus:border-caramel"
                  >
                    {editCities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-espresso">آدرس دقیق پستی *</span>
                <textarea
                  required
                  rows={3}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full resize-none rounded-xl border border-latte px-3 py-2.5 text-sm outline-none focus:border-caramel"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-espresso">کد پستی ۱۰ رقمی *</span>
                <input
                  required
                  dir="ltr"
                  value={editPostalCode}
                  maxLength={10}
                  onChange={(e) => setEditPostalCode(normalizeDigits(e.target.value))}
                  className="w-full rounded-xl border border-latte px-3 py-2.5 text-sm font-mono outline-none focus:border-caramel"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-espresso">ایمیل (اختیاری)</span>
                <input
                  dir="ltr"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-xl border border-latte px-3 py-2.5 text-sm outline-none focus:border-caramel"
                />
              </label>
              {editError && <p className="rounded-xl bg-red-50 p-2.5 text-xs font-bold text-red-600">{editError}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={editSaving}
                  className="flex-1 rounded-xl bg-espresso py-2.5 font-bold text-white transition hover:bg-caramel disabled:opacity-50"
                >
                  {editSaving ? "در حال ذخیره..." : "ذخیره مشخصات"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-xl border border-sand bg-white px-4 py-2.5 font-bold"
                >
                  انصراف
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="mt-3 space-y-2 text-sm">
                <div>نام: {customer.fullName}</div>
                <div>تلفن: <span dir="ltr">{customer.phone}</span></div>
                {customer.email && <div>ایمیل: <span dir="ltr">{customer.email}</span></div>}
                <div>استان: {customer.province || "—"}</div>
                <div>شهر: {customer.city || "—"}</div>
                <div>آدرس: {customer.address}</div>
                <div>کد پستی: <span dir="ltr">{customer.postalCode || "—"}</span></div>
              </div>
              {editSaved && <p className="mt-3 rounded-xl bg-emerald-50 p-2.5 text-xs font-bold text-emerald-800">✓ مشخصات ذخیره شد.</p>}
              <button onClick={startEdit} className="mt-4 w-full rounded-xl border border-sand bg-white py-2.5 text-sm font-bold">ویرایش مشخصات</button>
              <Link href="/products" className="mt-2 block w-full rounded-xl bg-espresso py-3 text-center font-bold text-white">ادامه خرید</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-10">در حال بارگذاری...</div>}>
      <AccountInner />
    </Suspense>
  );
}
