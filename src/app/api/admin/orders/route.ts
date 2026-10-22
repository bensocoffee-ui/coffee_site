import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, isAuthed } from "@/lib/adminAuth";
import { readOrders, updateOrder, type Order } from "@/lib/customerStore";

export async function GET() {
  const store = await cookies();
  if (!(await isAuthed(store.get(SESSION_COOKIE)?.value))) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const orders = readOrders();
  // Sort descending by creation date
  orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({ ok: true, orders });
}

export async function PATCH(req: Request) {
  const store = await cookies();
  if (!(await isAuthed(store.get(SESSION_COOKIE)?.value))) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      orderId: string;
      status?: Order["status"];
    };

    if (!body.orderId) {
      return NextResponse.json({ ok: false, error: "orderId is required" }, { status: 400 });
    }

    const updated = updateOrder(body.orderId, {
      ...(body.status ? { status: body.status } : {}),
    });

    if (!updated) {
      return NextResponse.json({ ok: false, error: "سفارش یافت نشد" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, order: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "خطای سرور" }, { status: 500 });
  }
}
