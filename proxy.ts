import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken, verifyRefreshToken, signAccessToken } from "@/lib/auth";

const PUBLIC_PATHS = ["/", "/login", "/register"];
const PUBLIC_API = ["/api/auth/login", "/api/auth/register"];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PATHS.includes(pathname) || PUBLIC_API.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const isDashboard = pathname.startsWith("/dashboard");
  const isApi = pathname.startsWith("/api");

  if (!isDashboard && !isApi) return NextResponse.next();

  const accessToken = req.cookies.get("access_token")?.value;
  const refreshToken = req.cookies.get("refresh_token")?.value;

  if (accessToken) {
    const payload = verifyAccessToken(accessToken);
    if (payload) {
      const res = NextResponse.next();
      res.headers.set("x-user-id", payload.userId);
      res.headers.set("x-user-role", payload.role);
      return res;
    }
  }

  // Try refresh token
  if (refreshToken) {
    const payload = verifyRefreshToken(refreshToken);
    if (payload) {
      const newAccessToken = signAccessToken({
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      });

      const res = NextResponse.next();
      res.cookies.set("access_token", newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 15,
        path: "/",
      });
      res.headers.set("x-user-id", payload.userId);
      res.headers.set("x-user-role", payload.role);
      return res;
    }
  }

  if (isDashboard) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};
