export const trackPixelEvent = (
  eventName: string,
  data: Record<string, any>,
  customData?: Record<string, any>,
  providedEventId?: string // Optional custom event ID for deduplication
) => {
  if (typeof window === "undefined") return null;

  // Use the provided eventId (e.g., orderCode) or fallback to a random UUID for non-purchase events
  const eventId = providedEventId || window.crypto.randomUUID();

  const getCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
  };

  if ((window as any).fbq) {
    (window as any).fbq("track", eventName, data, { eventID: eventId });
  }

  return {
    eventId,
    fbp: getCookie("_fbp"),
    fbc: getCookie("_fbc"),
    clientUserAgent: navigator.userAgent,
  };
};

export async function sendServerCapiEvent({
  eventName,
  eventId,
  value,
  currency = "MAD",
  email,
  phone,
  userIp,
  userAgent,
  pixelId,
}: {
  eventName: string;
  eventId: string;
  value: number;
  currency?: string;
  email?: string;
  phone?: string;
  userIp: string | null;
  userAgent: string | null;
  pixelId?: string;
}) {
  const activePixelId = pixelId || process.env.FACEBOOK_PIXEL_ID;
  const accessToken = process.env.FB_CAPI_ACCESS_TOKEN;

  if (!activePixelId || !accessToken) return;

  const crypto = await import("crypto");
  const hashData = (data?: string) => 
    data ? crypto.createHash("sha256").update(data.trim().toLowerCase()).digest("hex") : undefined;

  const payload = {
    data: [
      {
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        action_source: "website",
        user_data: {
          em: email ? [hashData(email)] : [],
          ph: phone ? [hashData(phone)] : [],
          client_ip_address: userIp || "0.0.0.0",
          client_user_agent: userAgent || "",
        },
        custom_data: {
          currency,
          value,
        },
      },
    ],
    test_event_code: process.env.META_TEST_EVENT_CODE,
  };

  try {
    await fetch(`https://graph.facebook.com/v20.0/${activePixelId}/events?access_token=${accessToken}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("[Meta CAPI] Server error:", err);
  }
}