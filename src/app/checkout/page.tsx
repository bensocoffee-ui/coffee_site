"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { getProduct, formatToman } from "@/lib/data";
import { PROVINCES, getCitiesByProvince } from "@/lib/iranProvinces";
import { normalizeDigits, normalizeIranianPhone } from "@/lib/normalizePhone";
import FreeShippingBar from "@/components/FreeShippingBar";
import ShippingInfoCard from "@/components/ShippingInfoCard";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total } = useCart();
  const [prefill, setPrefill] = useState<{
    fullName: string;
    address: string;
    email: string;
    province?: string;
    city?: string;
    postalCode?: string;
  } | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState("خراسان رضوی");
  const [city, setCity] = useState("مشهد");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [payMethod, setPayMethod] = useState<"zarinpal" | "zibal" | "cod" | "card">("zarinpal");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Available cities based on selected province
  const availableCities = getCitiesByProvince(province);

  useEffect(() => {
    fetch("/api/customer/me")
      .then((r) => r.json())
      .then((j) => {
        if (j.ok && j.customer) {
          setPrefill(j.customer);
          setFullName(j.customer.fullName || "");
          setPhone(j.customer.phone || "");
          setAddress(j.customer.address || "");
          setEmail(j.customer.email || "");
          if (j.customer.province) setProvince(j.customer.province);
          if (j.customer.city) setCity(j.customer.city);
          if (j.customer.postalCode) setPostalCode(j.customer.postalCode);
        }
      })
      .catch(() => {});
  }, []);

  function handleProvinceChange(newProv: string) {
    setProvince(newProv);
    const cities = getCitiesByProvince(newProv);
    if (cities.length > 0) {
      setCity(cities[0]);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-4xl">🛒</p>
        <p className="mt-4 font-bold">سبد خرید خالی است</p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-xl bg-espresso px-6 py-3 font-bold text-white transition hover:bg-caramel"
        >
          رفتن به فروشگاه
        </Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const cleanPhone = normalizeIranianPhone(phone);
    if (!/^09\d{9}$/.test(cleanPhone)) {
      setError("شماره تلفن همراه معتبر نیست. لطفاً یک شماره ۱۱ رقمی (مانند ۰۹۱۲۳۴۵۶۷۸۹) وارد کنید.");
      return;
    }

    const cleanPostal = normalizeDigits(postalCode);
    if (!/^\d{10}$/.test(cleanPostal)) {
      setError("کد پستی ۱۰ رقمی معتبر وارد کنید.");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        phone: cleanPhone,
        province,
        city,
        address,
        postalCode: cleanPostal,
        email: email || undefined,
        password,
        payMethod,
        items: items.map((i) => ({ slug: i.slug, qty: i.qty })),
      }),
    });
    const j = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok || !j.ok) {
      setError(j.error || "خطا در ثبت سفارش");
      return;
    }
    // clear cart
    localStorage.setItem("coffee-boutique-cart", "[]");
    if (j.paymentUrl) {
      window.location.href = j.paymentUrl;
    } else {
      router.push(`/account?new=${j.invoiceNo}`);
    }
  }

  const isTestCart = items.length > 0 && items.every((i) => i.slug === "test-zibal");
  const shipping = isTestCart ? 0 : total >= 20000000 ? 0 : 450000;
  const grand = total + shipping;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-extrabold text-espresso">تکمیل خرید و ثبت مشخصات</h1>
      <p className="mt-2 text-sm text-taiga">
        مشخصات گیرنده را جهت ارسال دقیق مرسوله وارد کنید. با شماره همراه حساب اختصاصی شما ساخته می‌شود تا فاکتورها را مشاهده کنید.
      </p>

      {/* Free Shipping Incentive */}
      {!isTestCart && (
        <div className="mt-5">
          <FreeShippingBar currentAmount={total} threshold={20000000} />
        </div>
      )}

      {prefill && (
        <div className="mt-4 rounded-xl bg-latte p-4 text-xs font-medium text-espresso">
          ✓ وارد شده به عنوان <strong>{prefill.fullName}</strong> — سفارش جدید به همین حساب کاربری متصل می‌شود.
        </div>
      )}

      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-latte bg-white p-6 shadow-sm">
        {/* Full Name & Phone */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-espresso">نام و نام خانوادگی تحویل‌گیرنده *</span>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-latte px-4 py-3 text-sm outline-none focus:border-caramel"
              placeholder="مثال: محمدرضا فاضل"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-espresso">شماره تلفن همراه (جهت رهگیری پیامکی) *</span>
            <input
              required
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(normalizeDigits(e.target.value))}
              className="w-full rounded-xl border border-latte px-4 py-3 text-sm font-mono outline-none focus:border-caramel"
              placeholder="09123456789"
            />
          </label>
        </div>

        {/* Province & City Selectors */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-espresso">استان مقصد *</span>
            <select
              value={province}
              onChange={(e) => handleProvinceChange(e.target.value)}
              className="w-full rounded-xl border border-latte bg-white px-4 py-3 text-sm font-medium text-espresso outline-none focus:border-caramel"
            >
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              </select>
              </label>

              <label className="block">
              <span className="mb-1 block text-xs font-bold text-espresso">شهر مقصد *</span>
              <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-latte bg-white px-4 py-3 text-sm font-medium text-espresso outline-none focus:border-caramel"
              >
              {availableCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              </select>
          </label>
        </div>

        {/* Full Address */}
        <label className="block">
          <span className="mb-1 block text-xs font-bold text-espresso">آدرس دقیق پستی *</span>
          <textarea
            required
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full resize-none rounded-xl border border-latte px-4 py-3 text-sm outline-none focus:border-caramel"
            placeholder="خیابان، کوچه، پلاک، واحد..."
          />
        </label>

        {/* Postal Code & Email */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-espresso">کد پستی ۱۰ رقمی *</span>
            <input
              required
              dir="ltr"
              value={postalCode}
              maxLength={10}
              onChange={(e) => setPostalCode(normalizeDigits(e.target.value))}
              className="w-full rounded-xl border border-latte px-4 py-3 text-sm font-mono outline-none focus:border-caramel"
              placeholder="مثال: 9185765432"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-espresso">ایمیل (اختیاری جهت دریافت فاکتور)</span>
            <input
              dir="ltr"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-latte px-4 py-3 text-sm outline-none focus:border-caramel"
              placeholder="info@example.com"
            />
          </label>
        </div>

        {/* Password */}
        <label className="block">
          <span className="mb-1 block text-xs font-bold text-espresso">رمز عبور برای حساب کاربری *</span>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-latte px-4 py-3 text-sm outline-none focus:border-caramel"
            placeholder="حداقل ۶ کاراکتر"
          />
          <span className="mt-1 block text-[11px] text-taiga">با همین شماره همراه و رمز، بعداً وارد حساب می‌شوید و سفارش را پیگیری می‌کنید.</span>
        </label>

        {/* Payment Method Selector */}
        <div className="space-y-3 pt-3">
          <span className="block text-xs font-bold text-espresso">شیوه پرداخت سفارش *</span>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <label
              className={`flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 transition ${
                payMethod === "zarinpal"
                  ? "border-caramel bg-latte/40 shadow-sm"
                  : "border-latte bg-white hover:border-sand"
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="payMethod"
                  value="zarinpal"
                  checked={payMethod === "zarinpal"}
                  onChange={() => setPayMethod("zarinpal")}
                  className="text-caramel"
                />
                <span className="text-xs font-extrabold text-espresso">درگاه شاپرک (زرین‌پال)</span>
              </div>
              <span className="mt-2 text-[11px] text-taiga">پرداخت آنلاین و امن با تمام کارت‌های بانکی</span>
            </label>

            <label
              className={`flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 transition ${
                payMethod === "zibal"
                  ? "border-caramel bg-latte/40 shadow-sm"
                  : "border-latte bg-white hover:border-sand"
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="payMethod"
                  value="zibal"
                  checked={payMethod === "zibal"}
                  onChange={() => setPayMethod("zibal")}
                  className="text-caramel"
                />
                <span className="text-xs font-extrabold text-espresso">درگاه شاپرک (زیبال)</span>
              </div>
              <span className="mt-2 text-[11px] text-taiga">درگاه پشتیبان شتابی با تمام کارت‌های بانکی</span>
            </label>

            <label
              className={`flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 transition ${
                payMethod === "cod"
                  ? "border-caramel bg-latte/40 shadow-sm"
                  : "border-latte bg-white hover:border-sand"
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="payMethod"
                  value="cod"
                  checked={payMethod === "cod"}
                  onChange={() => setPayMethod("cod")}
                  className="text-caramel"
                />
                <span className="text-xs font-extrabold text-espresso">پرداخت در محل</span>
              </div>
              <span className="mt-2 text-[11px] text-taiga">ویژه شهر مشهد (دستگاه کارتخوان سیار)</span>
            </label>

            <label
              className={`flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 transition ${
                payMethod === "card"
                  ? "border-caramel bg-latte/40 shadow-sm"
                  : "border-latte bg-white hover:border-sand"
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="payMethod"
                  value="card"
                  checked={payMethod === "card"}
                  onChange={() => setPayMethod("card")}
                  className="text-caramel"
                />
                <span className="text-xs font-extrabold text-espresso">کارت‌به‌کارت مستقیم</span>
              </div>
              <span className="mt-2 text-[11px] text-taiga">واریز مستقیم و ارسال فیش در تلگرام</span>
            </label>
          </div>
        </div>

        {/* Order Summary Box */}
        <div className="rounded-xl bg-cream p-4 text-sm">
          <div className="flex justify-between">
            <span>مجموع ارزش کالاها:</span>
            <b>{formatToman(total)}</b>
          </div>
          <div className="mt-2 flex justify-between">
            <span>هزینه بسته‌بندی و ارسال:</span>
            <b>{shipping === 0 ? <span className="text-green-700">رایگان</span> : formatToman(shipping)}</b>
          </div>
          <div className="mt-2 flex justify-between border-t border-dashed border-sand pt-2 text-base">
            <b>مبلغ نهایی قابل پرداخت:</b>
            <b className="text-caramel-dark">{formatToman(grand)}</b>
          </div>
        </div>

        {error && <p className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-espresso py-4 font-extrabold text-white transition hover:bg-caramel disabled:opacity-50"
        >
          {loading
            ? "در حال پردازش..."
            : payMethod === "zarinpal" || payMethod === "zibal" || payMethod === "gateway"
            ? "تأیید و اتصال به درگاه شاپرک"
            : "ثبت سفارش نهایی"}
        </button>
      </form>

      {/* Shipping Transparency Box */}
      <div className="mt-6">
        <ShippingInfoCard />
      </div>

      {/* Items Review */}
      <div className="mt-6 space-y-2 rounded-2xl border border-latte bg-white p-5 text-xs text-taiga">
        <p className="font-bold text-espresso">اقلام انتخابی شما در سبد خرید:</p>
        <ul className="space-y-2 divide-y divide-latte/50">
          {items.map((it) => {
            const p = getProduct(it.slug);
            if (!p) return null;
            return (
              <li key={it.slug} className="flex justify-between pt-2">
                <span className="font-medium text-espresso">
                  {p.name} × {it.qty} عدد
                </span>
                <span className="font-bold text-taiga">{formatToman(p.price * it.qty)}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
