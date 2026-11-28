import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  CUSTOMER_COOKIE,
  findCustomer,
  hashPassword,
  makeInvoiceNo,
  makeOrderId,
  readCustomers,
  readOrders,
  writeCustomers,
  writeOrders,
  updateOrder,
} from "@/lib/customerStore";
import { allProducts } from "@/lib/data";
import { requestZibalPayment } from "@/lib/zibal";
import { requestZarinpalPayment } from "@/lib/zarinpal";
import { normalizeDigits, normalizeIranianPhone } from "@/lib/normalizePhone";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      fullName?: string;
      phone?: string;
      province?: string;
      city?: string;
      address?: string;
      postalCode?: string;
      email?: string;
      password?: string;
      payMethod?: "gateway" | "zarinpal" | "zibal" | "cod" | "card";
      gatewayProvider?: "zarinpal" | "zibal";
      items?: { slug: string; qty: number }[];
    };

    const fullName = String(body.fullName || "").trim();
    const phone = normalizeIranianPhone(String(body.phone || ""));
    const province = String(body.province || "").trim();
    const city = String(body.city || "").trim();
    const address = String(body.address || "").trim();
    const postalCode = normalizeDigits(String(body.postalCode || "").trim());
    const email = String(body.email || "").trim() || undefined;
    const password = String(body.password || "");
    const payMethod = (body.payMethod || "gateway") as "gateway" | "zarinpal" | "zibal" | "cod" | "card";
    const itemsIn = Array.isArray(body.items) ? body.items : [];

    if (!fullName || fullName.length < 3)
      return NextResponse.json({ ok: false, error: "نام و نام خانوادگی لازم است" }, { status: 400 });
    if (!/^09\d{9}$/.test(phone))
      return NextResponse.json({ ok: false, error: "شماره تلفن معتبر نیست (09...)" }, { status: 400 });
    if (!address || address.length < 8)
      return NextResponse.json({ ok: false, error: "آدرس کامل وارد کنید" }, { status: 400 });
    if (!/^\d{10}$/.test(postalCode))
      return NextResponse.json({ ok: false, error: "کد پستی ۱۰ رقمی معتبر وارد کنید" }, { status: 400 });
    if (!password || password.length < 6)
      return NextResponse.json({ ok: false, error: "رمز عبور حداقل ۶ کاراکتر" }, { status: 400 });
    if (itemsIn.length === 0)
      return NextResponse.json({ ok: false, error: "سبد خرید خالی است" }, { status: 400 });

    // build order items with server-calculated prices
    const orderItems = [];
    let total = 0;
    for (const it of itemsIn) {
      const p = allProducts.find((x) => x.slug === it.slug);
      if (!p) continue;
      const qty = Math.max(1, Math.min(99, Math.floor(Number(it.qty) || 1)));
      orderItems.push({ slug: p.slug, name: p.name, price: p.price, qty });
      total += p.price * qty;
    }
    if (orderItems.length === 0)
      return NextResponse.json({ ok: false, error: "محصولی یافت نشد" }, { status: 400 });

    const isTestOrder = orderItems.length > 0 && orderItems.every((it) => it.slug === "test-zibal");
    const shipping = isTestOrder ? 0 : total >= 20000000 ? 0 : 450000;
    const grandTotal = total + shipping;

    // customer upsert
    let customer = findCustomer(phone);
    if (customer) {
      if (customer.passwordHash !== hashPassword(password)) {
        return NextResponse.json({ ok: false, error: "این شماره قبلا ثبت شده؛ رمز اشتباه است" }, { status: 401 });
      }
      // update info if changed
      let changed = false;
      if (customer.fullName !== fullName) { customer.fullName = fullName; changed = true; }
      if (customer.address !== address) { customer.address = address; changed = true; }
      if (province && customer.province !== province) { customer.province = province; changed = true; }
      if (city && customer.city !== city) { customer.city = city; changed = true; }
      if (postalCode && customer.postalCode !== postalCode) { customer.postalCode = postalCode; changed = true; }
      if (email !== undefined && customer.email !== email) { customer.email = email; changed = true; }
      if (changed) {
        const list = readCustomers().map((c) => (c.phone === phone ? customer! : c));
        writeCustomers(list);
      }
    } else {
      customer = {
        phone,
        fullName,
        province,
        city,
        address,
        postalCode,
        email,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      const list = readCustomers();
      list.push(customer);
      writeCustomers(list);
    }

    const order = {
      id: makeOrderId(),
      invoiceNo: makeInvoiceNo(),
      customerPhone: phone,
      customerName: fullName,
      province,
      city,
      address,
      postalCode,
      email,
      items: orderItems,
      total,
      shipping,
      grandTotal,
      status: "pending" as const,
      payMethod: (payMethod === "zarinpal" || payMethod === "zibal" ? "gateway" : payMethod) as "gateway" | "cod" | "card",
      createdAt: new Date().toISOString(),
    };
    const orders = readOrders();
    orders.push(order);
    writeOrders(orders);

    const store = await cookies();
    store.set(CUSTOMER_COOKIE, phone, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    const isOnlineGateway = payMethod === "gateway" || payMethod === "zarinpal" || payMethod === "zibal";
    const selectedGateway = (payMethod === "zibal" || body.gatewayProvider === "zibal") ? "zibal" : "zarinpal";

    if (isOnlineGateway) {
      const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "bensocoffee.com";
      const proto = req.headers.get("x-forwarded-proto") || "https";
      const origin = `${proto}://${host}`;

      if (selectedGateway === "zarinpal") {
        const callbackUrl = `${origin}/api/payment/callback?gateway=zarinpal`;
        const payRes = await requestZarinpalPayment({
          amount: grandTotal,
          description: `خرید از بنسو کافی - فاکتور ${order.invoiceNo}`,
          callbackUrl,
          mobile: phone,
          email,
        });

        if (payRes.ok) {
          updateOrder(order.id, { paymentAuthority: payRes.authority, payMethod: "gateway" });
          return NextResponse.json({
            ok: true,
            orderId: order.id,
            invoiceNo: order.invoiceNo,
            paymentUrl: payRes.paymentUrl,
          });
        } else {
          return NextResponse.json(
            {
              ok: false,
              error: `خطا در اتصال به درگاه زرین‌پال: ${payRes.error}`,
              orderId: order.id,
              invoiceNo: order.invoiceNo,
            },
            { status: 400 }
          );
        }
      } else {
        const callbackUrl = `${origin}/api/payment/callback?gateway=zibal`;
        const payRes = await requestZibalPayment({
          amount: grandTotal,
          description: `خرید از بنسو کافی - فاکتور ${order.invoiceNo}`,
          callbackUrl,
          orderId: order.id,
          mobile: phone,
        });

        if (payRes.ok) {
          updateOrder(order.id, { paymentAuthority: payRes.trackId, payMethod: "gateway" });
          return NextResponse.json({
            ok: true,
            orderId: order.id,
            invoiceNo: order.invoiceNo,
            paymentUrl: payRes.paymentUrl,
          });
        } else {
          return NextResponse.json(
            {
              ok: false,
              error: `خطا در اتصال به درگاه زیبال: ${payRes.error}`,
              orderId: order.id,
              invoiceNo: order.invoiceNo,
            },
            { status: 400 }
          );
        }
      }
    }

    return NextResponse.json({ ok: true, orderId: order.id, invoiceNo: order.invoiceNo });
  } catch (e: any) {
    console.error("CHECKOUT_ERROR:", e);
    return NextResponse.json({ ok: false, error: e?.message || "خطای سرور" }, { status: 500 });
  }
}
