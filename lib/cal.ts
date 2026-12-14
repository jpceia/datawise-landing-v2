import { getCalApi } from "@calcom/embed-react";
import { sendGTMEvent } from "@next/third-parties/google";

const BRAND_COLOR = "#0D47A1";

let listenersAdded = false;

/** Splits a booking page URL such as https://cal.com/user/event into the embed origin and link. */
function parseCalUrl(url: string): { calOrigin: string; calLink: string } | null {
  try {
    const parsed = new URL(url);
    const calLink = parsed.pathname.replace(/^\/+|\/+$/g, "");
    if (!calLink) return null;
    return { calOrigin: parsed.origin, calLink };
  } catch {
    return null;
  }
}

/**
 * Opens the Cal.com booking popup. The embed script is loaded only on the first call,
 * so Cal.com sets nothing in the browser until a visitor asks to book.
 */
export async function openCalBooking(
  url: string,
  prefill: { name?: string; email?: string; notes?: string },
): Promise<void> {
  const target = parseCalUrl(url);
  if (!target) throw new Error("Invalid Cal.com URL");

  const cal = await getCalApi({ embedJsUrl: `${target.calOrigin}/embed/embed.js` });

  if (!listenersAdded) {
    listenersAdded = true;
    cal("ui", {
      theme: "light",
      hideEventTypeDetails: false,
      styles: { branding: { brandColor: BRAND_COLOR } },
    });
    // Only the fact that a booking was made is sent, never the visitor's details.
    cal("on", {
      action: "bookingSuccessfulV2",
      callback: () => sendGTMEvent({ event: "booking_scheduled", value: 1 }),
    });
  }

  const config: Record<string, string> = {};
  if (prefill.name) config.name = prefill.name;
  if (prefill.email) config.email = prefill.email;
  if (prefill.notes) config.notes = prefill.notes;

  cal("modal", { calLink: target.calLink, calOrigin: target.calOrigin, config });
}
