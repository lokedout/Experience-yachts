import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { REFERRAL_COOKIE } from "@/lib/referral";
import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";

const REFERRAL_DAYS = 30;

// /wholesale is deliberately absent: it 404s for anyone without access rather
// than revealing itself with a login redirect.
const PROTECTED_PREFIXES = ["/dashboard"];

/**
 * Refreshes the Supabase session cookie and does an optimistic sign-in check
 * on protected routes. Role checks happen in the pages themselves (and in RLS).
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  // Bookings that arrive through a broker's link (?ref=<broker slug>) credit
  // that broker as the referring broker.
  const ref = request.nextUrl.searchParams.get("ref");
  const withReferral = (res: NextResponse) => {
    if (ref && /^[a-z0-9-]{2,40}$/i.test(ref)) {
      res.cookies.set(REFERRAL_COOKIE, ref.toLowerCase(), {
        maxAge: REFERRAL_DAYS * 86_400,
        httpOnly: true,
        sameSite: "lax",
        path: "/",
      });
    }
    return res;
  };
  if (!isSupabaseConfigured) return withReferral(response);

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        for (const { name, value } of toSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of toSet) response.cookies.set(name, value, options);
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  if (!data.user && PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`))) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  return withReferral(response);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
