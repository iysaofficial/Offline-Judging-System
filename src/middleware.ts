import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isLoginPage = pathname === "/loginpage";
  const jurySession = req.cookies.get("jurySession");

  // Jika belum login dan buka halaman apapun selain /loginpage
  if (!jurySession && !isLoginPage) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/loginpage";
    return NextResponse.redirect(loginUrl);
  }

  // Jika sudah login dan buka /loginpage → arahkan ke dashboard
  if (jurySession && isLoginPage) {
    const dashboardUrl = req.nextUrl.clone();
    dashboardUrl.pathname = "/dashboardpage";
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",                 // ⬅ Homepage ikut diproteksi (auto redirect ke login)
    "/dashboardpage/:path*",
    "/formpage/:path*",
    "/api/:path*",
  ],
};
