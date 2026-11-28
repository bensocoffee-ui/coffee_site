import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  CUSTOMER_COOKIE,
  findCustomer,
  readCustomers,
  writeCustomers,
} from "@/lib/customerStore";
import { normalizeDigits } from "@/lib/normalizePhone";

export async function GET() {
  const store = await cookies();
  const phone = store.get(CUSTOMER_COOKIE)?.value;
  if (!phone) return NextResponse.json({ ok: false }, { status: 401 });
  const c = findCustomer(phone);
  if (!c) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({
    ok: true,
    customer: {
      phone: c.phone,
      fullName: c.fullName,
      address: c.address,
      province: c.province,
      city: c.city,
      postalCode: c.postalCode,
      email: c.email,
    },
  });
}

export async function PATCH(req: Request) {
  const store = await cookies();
  const phone = store.get(CUSTOMER_COOKIE)?.value;
  if (!phone) return NextResponse.json({ ok: false }, { status: 401 });
  const c = findCustomer(phone);
  if (!c) return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await req.json().catch(() => null)) as {
    fullName?: string;
    address?: string;
    province?: string;
    city?: string;
    postalCode?: string;
    email?: string;
  } | null;
  if (!body) return NextResponse.json({ ok: false, error: "درخواست نامعتبر است" }, { status: 400 });

  const fullName = String(body.fullName ?? c.fullName).trim();
  const address = String(body.address ?? c.address).trim();
  const province = String(body.province ?? c.province ?? "").trim();
  const city = String(body.city ?? c.city ?? "").trim();
  const postalCode = normalizeDigits(String(body.postalCode ?? c.postalCode ?? "").trim());
  const email = String(body.email ?? c.email ?? "").trim() || undefined;

  if (!fullName || fullName.length < 3)
    return NextResponse.json({ ok: false, error: "نام و نام خانوادگی لازم است" }, { status: 400 });
  if (!address || address.length < 8)
    return NextResponse.json({ ok: false, error: "آدرس کامل وارد کنید" }, { status: 400 });
  if (!/^\d{10}$/.test(postalCode))
    return NextResponse.json({ ok: false, error: "کد پستی ۱۰ رقمی معتبر وارد کنید" }, { status: 400 });
  if (email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ ok: false, error: "ایمیل معتبر نیست" }, { status: 400 });

  const list = readCustomers().map((x) =>
    x.phone === phone
      ? { ...x, fullName, address, province, city, postalCode, email }
      : x
  );
  writeCustomers(list);
  const updated = findCustomer(phone);
  if (!updated) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({
    ok: true,
    customer: {
      phone: updated.phone,
      fullName: updated.fullName,
      address: updated.address,
      province: updated.province,
      city: updated.city,
      postalCode: updated.postalCode,
      email: updated.email,
    },
  });
}
