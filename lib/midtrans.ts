import crypto from "crypto";

export function getMidtransServerKey(): string | null {
  const key = process.env.MIDTRANS_SERVER_KEY?.trim();
  return key ? key : null;
}

export function isMidtransProduction(): boolean {
  const key = getMidtransServerKey() ?? "";
  if (key.startsWith("SB-Mid-")) return false;
  return process.env.MIDTRANS_IS_PRODUCTION === "true";
}

function getAuthHeader(serverKey: string): string {
  return `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
}

export interface MidtransSnapRequest {
  orderId: string;
  amount: number;
  planName: string;
  description: string;
  customerName: string;
  customerEmail?: string | null;
  finishUrl: string;
}

export interface MidtransSnapResponse {
  token: string;
  redirect_url: string;
}

export async function createMidtransSnapTransaction(
  params: MidtransSnapRequest
): Promise<MidtransSnapResponse> {
  const serverKey = getMidtransServerKey();
  if (!serverKey) {
    throw new Error("MIDTRANS_SERVER_KEY is not configured");
  }

  const baseUrl = isMidtransProduction()
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";

  const grossAmount = Math.max(1000, Math.round(params.amount));

  const payload = {
    transaction_details: {
      order_id: params.orderId,
      gross_amount: grossAmount,
    },
    item_details: [
      {
        id: params.orderId.slice(0, 48),
        price: grossAmount,
        quantity: 1,
        name: params.planName.slice(0, 50),
      },
    ],
    customer_details: {
      first_name: params.customerName.slice(0, 50) || "Customer",
      email: params.customerEmail || undefined,
    },
    callbacks: {
      finish: params.finishUrl,
    },
  };

  const res = await fetch(baseUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: getAuthHeader(serverKey),
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.redirect_url) {
    if (res.status === 401) {
      throw new Error(
        `Midtrans 401 Unauthorized (${isMidtransProduction() ? "Production" : "Sandbox"}): pastikan MIDTRANS_SERVER_KEY valid dan akun Midtrans sudah aktif.`
      );
    }
    const errMsg =
      Array.isArray(data.error_messages) && data.error_messages.length > 0
        ? data.error_messages.join(", ")
        : data.error || data.status_message || `Midtrans Snap error (HTTP ${res.status})`;
    throw new Error(errMsg);
  }

  return {
    token: data.token,
    redirect_url: data.redirect_url,
  };
}

export interface MidtransStatusResponse {
  order_id: string;
  status_code: string;
  transaction_status: string;
  fraud_status?: string;
  gross_amount: string;
  payment_type?: string;
  transaction_id?: string;
}

export async function getMidtransTransactionStatus(
  orderId: string
): Promise<MidtransStatusResponse> {
  const serverKey = getMidtransServerKey();
  if (!serverKey) {
    throw new Error("MIDTRANS_SERVER_KEY is not configured");
  }

  const apiBase = isMidtransProduction()
    ? "https://api.midtrans.com/v2"
    : "https://api.sandbox.midtrans.com/v2";

  const res = await fetch(`${apiBase}/${encodeURIComponent(orderId)}/status`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: getAuthHeader(serverKey),
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.status_message || "Failed to fetch Midtrans transaction status");
  }
  return data;
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = getMidtransServerKey();
  if (!serverKey) return false;

  const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${serverKey}`;
  const expected = crypto.createHash("sha512").update(raw).digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(params.signatureKey, "hex")
    );
  } catch {
    return expected === params.signatureKey;
  }
}

export function isMidtransPaid(status: string, fraudStatus?: string): boolean {
  if (status === "settlement") return true;
  if (status === "capture" && (!fraudStatus || fraudStatus === "accept")) return true;
  return false;
}
