const ZARINPAL_MERCHANT_ID =
  process.env.ZARINPAL_MERCHANT ||
  process.env.ZARINPAL_MERCHANT_ID ||
  "f1cdeaba-4d07-4c86-82cd-4b494431e276";

const ZARINPAL_API_BASE = "https://api.zarinpal.com/pg/v4/payment";
const ZARINPAL_START_PAY =
  process.env.ZARINPAL_START_URL || "https://payment.zarinpal.com/pg/StartPay";

export type PaymentRequestParams = {
  amount: number; // In Tomans (will be converted to Rials * 10)
  description: string;
  callbackUrl: string;
  mobile?: string;
  email?: string;
};

export type PaymentRequestResult =
  | { ok: true; authority: string; paymentUrl: string; fee: number }
  | { ok: false; error: string; code?: number };

export async function requestZarinpalPayment(
  params: PaymentRequestParams
): Promise<PaymentRequestResult> {
  try {
    // Convert Tomans to Rials (x10). Zarinpal minimum is 15,000 Rials (1,500 Tomans)
    const amountInRials = Math.max(15000, Math.round(params.amount * 10));
    const payload = {
      merchant_id: ZARINPAL_MERCHANT_ID,
      amount: amountInRials,
      description: params.description,
      callback_url: params.callbackUrl,
      metadata: {
        mobile: params.mobile || undefined,
        email: params.email || undefined,
      },
    };

    const res = await fetch(`${ZARINPAL_API_BASE}/request.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (data?.data?.code === 100 && data?.data?.authority) {
      const authority = String(data.data.authority);
      return {
        ok: true,
        authority,
        paymentUrl: `${ZARINPAL_START_PAY}/${authority}`,
        fee: Number(data.data.fee || 0),
      };
    }

    const errorMsg =
      data?.errors?.message ||
      (Array.isArray(data?.errors?.validations) && data.errors.validations[0]) ||
      `خطای درگاه زرین‌پال (کد: ${data?.errors?.code || data?.data?.code || "نامشخص"})`;

    return {
      ok: false,
      error: errorMsg,
      code: data?.errors?.code || data?.data?.code,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, error: `عدم برقراری ارتباط با زرین‌پال: ${msg}` };
  }
}

export type PaymentVerifyResult =
  | {
      ok: true;
      refId: string;
      cardPan?: string;
      cardHash?: string;
      fee?: number;
      code: number;
    }
  | { ok: false; error: string; code?: number };

export async function verifyZarinpalPayment(
  amount: number,
  authority: string
): Promise<PaymentVerifyResult> {
  try {
    const amountInRials = Math.max(15000, Math.round(amount * 10));
    const payload = {
      merchant_id: ZARINPAL_MERCHANT_ID,
      amount: amountInRials,
      authority,
    };

    const res = await fetch(`${ZARINPAL_API_BASE}/verify.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    // 100 = success, 101 = already verified
    if (data?.data?.code === 100 || data?.data?.code === 101) {
      return {
        ok: true,
        refId: String(data.data.ref_id),
        cardPan: data.data.card_pan || undefined,
        cardHash: data.data.card_hash || undefined,
        fee: data.data.fee,
        code: data.data.code,
      };
    }

    const errorMsg =
      data?.errors?.message ||
      `تراکنش ناموفق یا تأیید نشد (کد: ${data?.errors?.code || data?.data?.code || "نامشخص"})`;

    return {
      ok: false,
      error: errorMsg,
      code: data?.errors?.code || data?.data?.code,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, error: `خطای تأیید پرداخت: ${msg}` };
  }
}
