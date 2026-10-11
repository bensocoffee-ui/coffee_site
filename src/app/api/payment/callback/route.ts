import { NextRequest, NextResponse } from "next/server";
import { findOrderByAuthority, updateOrder } from "@/lib/customerStore";
import { verifyZarinpalPayment } from "@/lib/zarinpal";

export async function GET(req: NextRequest) {
  return handleCallback(req);
}

export async function POST(req: NextRequest) {
  return handleCallback(req);
}

async function handleCallback(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const authority = url.searchParams.get("Authority") || "";
    const status = url.searchParams.get("Status") || "";

    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "bensocoffee.com";
    const proto = req.headers.get("x-forwarded-proto") || "https";
    const baseUrl = `${proto}://${host}`;

    if (!authority) {
      return NextResponse.redirect(`${baseUrl}/account?error=missing_authority`);
    }

    const order = findOrderByAuthority(authority);
    if (!order) {
      return NextResponse.redirect(`${baseUrl}/account?error=order_not_found`);
    }

    // If customer canceled or payment failed at Shaparak
    if (status !== "OK") {
      updateOrder(order.id, { status: "failed" });
      return NextResponse.redirect(
        `${baseUrl}/account/${order.id}?status=canceled&invoice=${order.invoiceNo}`
      );
    }

    // Verify payment with Zarinpal
    const verifyRes = await verifyZarinpalPayment(order.grandTotal, authority);

    if (verifyRes.ok) {
      updateOrder(order.id, {
        status: "paid",
        paymentRefId: verifyRes.refId,
        paymentCardPan: verifyRes.cardPan || "",
        paidAt: new Date().toISOString(),
      });
      return NextResponse.redirect(
        `${baseUrl}/account/${order.id}?status=success&refId=${verifyRes.refId}&invoice=${order.invoiceNo}`
      );
    } else {
      updateOrder(order.id, { status: "failed" });
      return NextResponse.redirect(
        `${baseUrl}/account/${order.id}?status=verify_failed&error=${encodeURIComponent(
          verifyRes.error
        )}&invoice=${order.invoiceNo}`
      );
    }
  } catch {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "bensocoffee.com";
    const proto = req.headers.get("x-forwarded-proto") || "https";
    return NextResponse.redirect(`${proto}://${host}/account?error=internal_error`);
  }
}
