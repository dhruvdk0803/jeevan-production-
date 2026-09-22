import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: {
    default: "Admin · Jeevan Productions",
    template: "%s · Admin · Jeevan Productions",
  },
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Admin root. Rendered as a fixed, self-scrolling layer so it is isolated from
 * the public site chrome and from Lenis smooth scrolling (data-lenis-prevent
 * hands wheel/touch scrolling back to the browser).
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-lenis-prevent
      className="admin-root fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-bone-white text-charcoal"
    >
      {children}
    </div>
  );
}
