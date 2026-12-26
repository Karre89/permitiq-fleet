import { NextRequest, NextResponse } from "next/server";
import { fetchCarrier, normalizeUsdot } from "@/lib/fmcsa";
import { toSignupLookupResponse, UNAVAILABLE_MESSAGE, type SignupLookupResponse } from "@/lib/signup-company";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";

/**
 * USDOT lookup for the register form (no account exists yet, so no auth).
 *
 * Returns only FMCSA public-record fields: legal name, MC number, physical
 * address and phone, plus power-unit and driver counts for display. Only
 * the USDOT number is sent to FMCSA. Rate-limited per IP so the public
 * endpoint cannot be used to burn through our FMCSA key.
 *
 * Every outcome the form can recover from returns 200 with found:false and
 * a plain message, so the form falls back to manual entry instead of
 * showing an error page.
 */

export const dynamic = "force-dynamic";

const limiter = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 });

export async function GET(req: NextRequest) {
  const usdot = normalizeUsdot(req.nextUrl.searchParams.get("dot"));
  if (!usdot) {
    return NextResponse.json({ error: "Enter a USDOT number (1 to 8 digits)." }, { status: 400 });
  }

  if (!limiter.hit(clientIp(req.headers))) {
    return NextResponse.json(
      { error: "Too many lookups. Wait a few minutes, or enter your company details by hand." },
      { status: 429 },
    );
  }

  const webKey = process.env.FMCSA_API_KEY;
  if (!webKey) {
    console.error("[fmcsa/signup-lookup] FMCSA_API_KEY is not set; signup falls back to manual entry");
    const body: SignupLookupResponse = { found: false, reason: "unavailable", message: UNAVAILABLE_MESSAGE };
    return NextResponse.json(body);
  }

  const result = await fetchCarrier(usdot, webKey);
  if (!result.ok && result.reason !== "not_found") {
    // bad_key is the case seen before in production (PR #16): log it
    // plainly so it is visible, and let the form fall back.
    console.error(
      `[fmcsa/signup-lookup] FMCSA lookup failed (${result.reason}${result.detail ? `: ${result.detail}` : ""}); signup falls back to manual entry`,
    );
  }
  return NextResponse.json(toSignupLookupResponse(result));
}
