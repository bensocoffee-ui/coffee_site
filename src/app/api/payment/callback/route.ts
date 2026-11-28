import { NextRequest, NextResponse } from "next/server";
import { findOrderByAuthority, updateOrder } from "@/lib/customerStore";
import { verifyZibalPayment } from "@/lib/zibal";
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
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "bensocoffee.com";
    const proto = req.headers.get("x-forwarded-proto") || "https";
    const baseUrl = `${proto}://${host}`;

    // Zibal parameters
    const trackId = url.searchParams.get("trackId") || "";
    const zibalSuccess = url.searchParams.get("success");
    const zibalStatus = url.searchParams.get("status");

    // Zarinpal parameters
    const zarinpalAuthority = url.searchParams.get("Authority") || "";
    const zarinpalStatus = url.searchParams.get("Status") || "";

    // 1. Check if Zibal callback
    if (trackId) {
      const order = findOrderByAuthority(trackId);
      if (!order) {
        return NextResponse.redirect(`${baseUrl}/account?error=order_not_found`);
      }

      // If user canceled or transaction failed at bank
      if (zibalSuccess !== "1" || zibalStatus === "3") {
        updateOrder(order.id, { status: "failed" });
        return NextResponse.redirect(
          `${baseUrl}/account/${order.id}?status=canceled&invoice=${order.invoiceNo}`
        );
      }

      // Verify payment with Zibal
      const verifyRes = await verifyZibalPayment(trackId);

      if (verifyRes.ok) {
        updateOrder(order.id, {
          status: "paid",
          paymentRefId: verifyRes.refNumber,
          paymentCardPan: verifyRes.cardNumber || "",
          paidAt: verifyRes.paidAt || new Date().toISOString(),
        });
        return NextResponse.redirect(
          `${baseUrl}/account/${order.id}?status=success&refId=${verifyRes.refNumber}&invoice=${order.invoiceNo}`
        );
      } else {
        updateOrder(order.id, { status: "failed" });
        return NextResponse.redirect(
          `${baseUrl}/account/${order.id}?status=verify_failed&error=${encodeURIComponent(
            verifyRes.error
          )}&invoice=${order.invoiceNo}`
        );
      }
    }

    // 2. Fallback to Zarinpal callback if Authority exists
    if (zarinpalAuthority) {
      const order = findOrderByAuthority(zarinpalAuthority);
      if (!order) {
        return NextResponse.redirect(`${baseUrl}/account?error=order_not_found`);
      }

      if (zarinpalStatus !== "OK") {
        updateOrder(order.id, { status: "failed" });
        return NextResponse.redirect(
          `${baseUrl}/account/${order.id}?status=canceled&invoice=${order.invoiceNo}`
        );
      }

      const verifyRes = await verifyZarinpalPayment(order.grandTotal, zarinpalAuthority);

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
    }

    return NextResponse.redirect(`${baseUrl}/account?error=missing_authority`);
  } catch {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "bensocoffee.com";
    const proto = req.headers.get("x-forwarded-proto") || "https";
    return NextResponse.redirect(`${proto}://${host}/account?error=internal_error`);
  }
}
