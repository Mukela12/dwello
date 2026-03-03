"use client";

import { Building2 } from "lucide-react";
import { Icon } from "@iconify/react";
import Link from "next/link";

const features = [
  { solarIcon: "solar:home-angle-bold-duotone", label: "Properties", color: "text-primary", bg: "bg-primary/10" },
  { solarIcon: "solar:users-group-rounded-bold-duotone", label: "Tenants", color: "text-blue-400", bg: "bg-blue-500/10" },
  { solarIcon: "solar:wallet-money-bold-duotone", label: "Payments", color: "text-emerald-400", bg: "bg-emerald-500/10" },
  { solarIcon: "solar:chart-2-bold-duotone", label: "Analytics", color: "text-purple-400", bg: "bg-purple-500/10" },
  { solarIcon: "solar:shield-check-bold-duotone", label: "Secure", color: "text-amber-400", bg: "bg-amber-500/10" },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* Left panel - premium brand showcase */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[hsl(200,15%,5%)] p-10 lg:flex">
        {/* Dot grid background */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        {/* Ambient glow */}
        <div className="absolute -right-32 top-1/4 h-[500px] w-[500px] rounded-full bg-primary/8 blur-[150px]" />
        <div className="absolute -left-20 bottom-1/3 h-[400px] w-[400px] rounded-full bg-emerald-500/5 blur-[120px]" />

        {/* Logo */}
        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary shadow-lg shadow-primary/20">
              <Building2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-white">
              MwiniPay
            </span>
          </Link>
        </div>

        {/* Center feature showcase */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-8">
          {/* Hero icon */}
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-600 shadow-2xl shadow-primary/25">
            <Building2 className="h-10 w-10 text-white" />
          </div>

          {/* Tagline */}
          <div className="text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              Property management,
              <br />
              <span className="bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">
                simplified
              </span>
            </h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/50">
              Manage properties, collect rent, and track maintenance — all in one platform.
            </p>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {features.map((f) => (
              <div
                key={f.label}
                className="flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.04] px-3.5 py-2 backdrop-blur-sm"
              >
                <div className={`flex h-6 w-6 items-center justify-center rounded-md ${f.bg}`}>
                  <Icon icon={f.solarIcon} className={`h-3.5 w-3.5 ${f.color}`} />
                </div>
                <span className="text-xs font-medium text-white/70">{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial */}
        <div className="relative z-10">
          <blockquote className="space-y-3">
            <p className="text-xl font-semibold leading-snug text-white">
              &ldquo;MwiniPay has completely transformed how I manage my rental
              properties. Collecting rent is now effortless.&rdquo;
            </p>
            <footer className="text-sm text-white/60">
              &mdash; Property Owner, Lusaka
            </footer>
          </blockquote>
        </div>

        <div className="relative z-10 text-xs text-white/40">
          &copy; {new Date().getFullYear()} MwiniPay. All rights reserved.
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex flex-1 items-center justify-center bg-background p-4">
        <div className="w-full max-w-[420px]">{children}</div>
      </div>
    </div>
  );
}
