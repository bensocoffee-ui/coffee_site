const ZIBAL_MERCHANT = process.env.ZIBAL_MERCHANT || "zibal";
const ZIBAL_API_BASE = "https://gateway.zibal.ir/v1";
const ZIBAL_START_URL = "https://gateway.zibal.ir/start";

export type ZibalRequestParams = {
  amount: number; // In Tomans (will be converted to Rials)
  description: string;
  callbackUrl: string;
  orderId?: string;
  mobile?: string;
};

export type ZibalRequestResult =
  | { ok: true; trackId: string; paymentUrl: string; result: number; message: string }
  | { ok: false; error: string; result?: number };

export async function requestZibalPayment(
  params: ZibalRequestParams
): Promise<ZibalRequestResult> {
  try {
    const amountInRials = Math.round(params.amount * 10);
    const payload = {
      merchant: ZIBAL_MERCHANT,
      amount: amountInRials,
      callbackUrl: params.callbackUrl,
      description: params.description,
      orderId: params.orderId || undefined,
      mobile: params.mobile || undefined,
    };

    const res = await fetch(`${ZIBAL_API_BASE}/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (data?.result === 100 && data?.trackId) {
      const trackId = String(data.trackId);
      return {
        ok: true,
        trackId,
        paymentUrl: `${ZIBAL_START_URL}/${trackId}`,
        result: data.result,
        message: data.message || "success",
      };
    }

    const errorMsg =
      getZibalRequestError(data?.result) ||
      data?.message ||
      `خطای درگاه زیبال (کد: ${data?.result || "نامشخص"})`;

    return {
      ok: false,
      error: errorMsg,
      result: data?.result,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, error: `عدم برقراری ارتباط با درگاه زیبال: ${msg}` };
  }
}

export type ZibalVerifyResult =
  | {
      ok: true;
      refNumber: string;
      cardNumber?: string;
      paidAt?: string;
      amount?: number; // In Tomans
      result: number;
      status?: number;
    }
  | { ok: false; error: string; result?: number; status?: number };

export async function verifyZibalPayment(trackId: string): Promise<ZibalVerifyResult> {
  try {
    const payload = {
      merchant: ZIBAL_MERCHANT,
      trackId: Number(trackId),
    };

    const res = await fetch(`${ZIBAL_API_BASE}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    // 100 = success, 201 = already verified
    if (data?.result === 100 || data?.result === 201) {
      return {
        ok: true,
        refNumber: String(data.refNumber || trackId),
        cardNumber: data.cardNumber || undefined,
        paidAt: data.paidAt || undefined,
        amount: data.amount ? Math.round(Number(data.amount) / 10) : undefined,
        result: data.result,
        status: data.status,
      };
    }

    const errorMsg =
      getZibalVerifyError(data?.result, data?.status) ||
      data?.message ||
      `تراکنش ناموفق یا تایید نشده است (کد: ${data?.result || "نامشخص"})`;

    return {
      ok: false,
      error: errorMsg,
      result: data?.result,
      status: data?.status,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, error: `خطای تایید پرداخت زیبال: ${msg}` };
  }
}

export async function inquiryZibalPayment(trackId: string) {
  try {
    const payload = {
      merchant: ZIBAL_MERCHANT,
      trackId: Number(trackId),
    };

    const res = await fetch(`${ZIBAL_API_BASE}/inquiry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    return await res.json().catch(() => ({}));
  } catch {
    return { result: -1, message: "Inquiry network error" };
  }
}

function getZibalRequestError(code?: number): string | null {
  switch (code) {
    case 102:
      return "مرچنت یافت نشد (کد ۱۰۲)";
    case 103:
      return "مرچنت درگاه زیبال غیرفعال است (کد ۱۰۳)";
    case 104:
      return "مرچنت درگاه زیبال نامعتبر است (کد ۱۰۴)";
    case 105:
      return "مبلغ سفارش کمتر از حد مجاز (حداقل ۱۰۰ تومان) است (کد ۱۰۵)";
    case 106:
      return "آدرس Callback نامعتبر است (کد ۱۰۶)";
    case 113:
      return "مبلغ تراکنش بیش از سقف مجاز است (کد ۱۱۳)";
    case 115:
      return "آدرس IP سرور در پنل زیبال ثبت نشده است (کد ۱۱۵)";
    default:
      return null;
  }
}

function getZibalVerifyError(code?: number, status?: number): string | null {
  if (status !== undefined && status !== null) {
    switch (status) {
      case -1:
        return "تراکنش در انتظار پرداخت است";
      case 3:
        return "پرداخت توسط کاربر لغو گردید";
      case 4:
        return "شماره کارت پرداخت‌کننده نامعتبر است";
      case 5:
        return "موجودی حساب کافی نیست";
      case 6:
        return "رمز کارت واردشده اشتباه است";
      case 7:
        return "تعداد درخواست‌ها بیش از حد مجاز است";
      case 10:
        return "بانک صادرکننده کارت نامعتبر است";
      case 11:
        return "خطای سوییچ شاپرک";
    }
  }

  switch (code) {
    case 102:
      return "مرچنت یافت نشد";
    case 103:
      return "مرچنت غیرفعال است";
    case 104:
      return "مرچنت نامعتبر است";
    case 202:
      return "سفارش پرداخت نشده یا ناموفق بوده است";
    case 203:
      return "شناسه رهگیری (trackId) نامعتبر است";
    default:
      return null;
  }
}
