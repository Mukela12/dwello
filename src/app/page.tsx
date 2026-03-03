"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Icon } from "@iconify/react";
import {
  Building2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import { ButtonColorful } from "@/components/ui/button-colorful";
import { FeatureSteps } from "@/components/ui/feature-steps";
import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { Dock, DockIcon, DockItem, DockLabel } from "@/components/ui/dock";
import { RulerCarousel } from "@/components/ui/ruler-carousel";

const features = [
  {
    solarIcon: "solar:iphone-bold-duotone",
    title: "Mobile Money Payments",
    description:
      "Accept rent via MTN, Airtel, and Zamtel mobile money. Tenants pay from their phones in seconds.",
  },
  {
    solarIcon: "solar:bell-bing-bold-duotone",
    title: "Automated Reminders",
    description:
      "Never chase rent again. Automatic SMS and email reminders keep tenants informed.",
  },
  {
    solarIcon: "solar:users-group-rounded-bold-duotone",
    title: "Tenant Portal",
    description:
      "Tenants get their own dashboard — view lease details, make payments, submit maintenance requests.",
  },
  {
    solarIcon: "solar:chart-2-bold-duotone",
    title: "Financial Dashboard",
    description:
      "Track revenue, occupancy rates, and payment trends in real time with beautiful analytics.",
  },
  {
    solarIcon: "solar:sledgehammer-bold-duotone",
    title: "Maintenance Tracking",
    description:
      "Tenants submit requests with photos. Track status from open to resolved, all in one place.",
  },
  {
    solarIcon: "solar:shield-check-bold-duotone",
    title: "Zero Paperwork",
    description:
      "No more receipt books or spreadsheets. Every payment, tenant, and property is managed digitally.",
  },
];

const howItWorksSteps = [
  {
    step: "Step 1",
    title: "Add your properties",
    content:
      "Register your properties and units. Set rent amounts, add details, and organize everything in minutes.",
    icon: <Icon icon="solar:buildings-2-bold-duotone" className="h-5 w-5" />,
  },
  {
    step: "Step 2",
    title: "Invite your tenants",
    content:
      "Send email invitations to tenants. They create an account and get instant access to their portal.",
    icon: <Icon icon="solar:users-group-rounded-bold-duotone" className="h-5 w-5" />,
  },
  {
    step: "Step 3",
    title: "Collect payments",
    content:
      "Tenants pay rent via mobile money. You track every payment automatically in real time.",
    icon: <Icon icon="solar:wallet-money-bold-duotone" className="h-5 w-5" />,
  },
  {
    step: "Step 4",
    title: "Track everything",
    content:
      "View analytics, manage maintenance requests, and export reports — all from one dashboard.",
    icon: <Icon icon="solar:chart-2-bold-duotone" className="h-5 w-5" />,
  },
];

const fadeIn = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

export default function LandingPage() {
  const statsRef = useRef<HTMLDivElement>(null);

  return (
    <div className="min-h-screen bg-background">
      {/* ─── Navigation ─── */}
      <nav className="fixed left-0 right-0 top-0 z-50 border-b border-border/40 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Building2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold tracking-tight">
              MwiniPay
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
              >
                Log in
              </Button>
            </Link>
            <Link href="/register">
              <ButtonColorful label="Get Started" className="h-9 px-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Hero Section with ContainerScroll ─── */}
      <div className="relative overflow-hidden">
        {/* Animated grid background */}
        <AnimatedGridPattern
          numSquares={40}
          maxOpacity={0.06}
          duration={4}
          className="absolute inset-0 z-0 h-full w-full [mask-image:radial-gradient(800px_circle_at_center,white,transparent)]"
        />

        {/* Gradient orbs */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute -right-32 top-1/4 h-[600px] w-[600px] rounded-full bg-primary/[0.06] blur-[150px]" />
          <div className="absolute -left-32 bottom-1/3 h-[500px] w-[500px] rounded-full bg-emerald-500/[0.04] blur-[120px]" />
        </div>

        <ContainerScroll
          titleComponent={
            <div className="relative pt-20">
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                  </span>
                  Built for Zambian landlords
                </span>
              </motion.div>

              {/* Main headline */}
              <motion.h1
                className="mt-8 text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl xl:text-8xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                Rental management
                <br />
                <span className="bg-gradient-to-r from-primary via-emerald-500 to-teal-400 bg-clip-text text-transparent">
                  reimagined
                </span>
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:text-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                Collect rent via mobile money, track payments, manage tenants,
                and handle maintenance — all from one platform.
              </motion.p>

              {/* CTA buttons */}
              <motion.div
                className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <Link href="/register">
                  <ButtonColorful
                    label="Start for free"
                    className="h-12 px-8 text-sm"
                  />
                </Link>
                <Link href="/login">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 px-8 text-sm font-medium"
                  >
                    Sign in to your account
                  </Button>
                </Link>
              </motion.div>
            </div>
          }
        >
          {/* Dashboard mockup inside the 3D card */}
          <div className="flex h-full w-full flex-col bg-background p-4 md:p-6">
            {/* Mockup header */}
            <div className="flex items-center justify-between border-b border-border/50 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <Building2 className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="text-sm font-semibold">MwiniPay Dashboard</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-muted" />
                <div className="h-3 w-16 rounded bg-muted" />
              </div>
            </div>

            {/* Mockup stats */}
            <div className="mt-4 grid grid-cols-4 gap-3">
              {[
                {
                  label: "Properties",
                  value: "12",
                  color: "bg-primary/10 text-primary",
                },
                {
                  label: "Revenue",
                  value: "K48,200",
                  color: "bg-emerald-500/10 text-emerald-600",
                },
                {
                  label: "Occupancy",
                  value: "94%",
                  color: "bg-blue-500/10 text-blue-600",
                },
                {
                  label: "Overdue",
                  value: "3",
                  color: "bg-red-500/10 text-red-600",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border/50 bg-card p-3"
                >
                  <p className="text-[10px] text-muted-foreground sm:text-xs">
                    {stat.label}
                  </p>
                  <p
                    className={`mt-1 text-sm font-bold sm:text-lg ${stat.color.split(" ")[1]}`}
                  >
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Mockup chart area */}
            <div className="mt-4 flex flex-1 gap-3">
              <div className="flex-1 rounded-xl border border-border/50 bg-card p-4">
                <p className="text-[10px] font-medium text-muted-foreground sm:text-xs">
                  Revenue Overview
                </p>
                <div className="mt-3 flex h-full items-end gap-1.5 pb-6">
                  {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map(
                    (h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-gradient-to-t from-primary/60 to-primary/20"
                        style={{ height: `${h}%` }}
                      />
                    )
                  )}
                </div>
              </div>
              <div className="hidden w-1/3 space-y-2 sm:block">
                {["Mwale - K2,500", "Banda - K3,200", "Phiri - K1,800"].map(
                  (item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 rounded-lg border border-border/50 bg-card p-2.5"
                    >
                      <div className="h-6 w-6 rounded-full bg-primary/10" />
                      <span className="text-[10px] text-muted-foreground sm:text-xs">
                        {item}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </ContainerScroll>
      </div>

      {/* ─── Stats Ruler Carousel ─── */}
      <section ref={statsRef} className="relative border-y bg-card py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RulerCarousel
            originalItems={[
              { id: 1, title: "500+", description: "Properties Managed" },
              { id: 2, title: "98%", description: "Collection Rate" },
              { id: 3, title: "2min", description: "Average Payment Time" },
              { id: 4, title: "24/7", description: "System Availability" },
            ]}
          />
        </div>
      </section>

      {/* ─── Connected Ecosystem — Bento Grid ─── */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeIn}
            transition={{ duration: 0.5 }}
          >
            <TextShimmer
              as="span"
              className="text-sm font-medium uppercase tracking-widest"
              duration={3}
            >
              The Ecosystem
            </TextShimmer>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Everything connected.{" "}
              <span className="text-muted-foreground">Everything in sync.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
              MwiniPay connects landlords, tenants, properties, and payments
              into one seamless ecosystem.
            </p>
          </motion.div>

          {/* Bento grid */}
          <motion.div
            className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={stagger}
          >
            {/* Property management — spans 2 cols on large */}
            <motion.div
              variants={fadeIn}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-border/50 bg-card p-6 lg:col-span-2"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <Icon icon="solar:home-angle-bold-duotone" className="h-5 w-5 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">Property Hub</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Add properties, manage units, track occupancy rates, and monitor revenue — all from a single dashboard.
              </p>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  { label: "Properties", value: "12", color: "text-primary" },
                  { label: "Occupancy", value: "94%", color: "text-emerald-600" },
                  { label: "Units", value: "48", color: "text-blue-600" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-lg border border-border/50 bg-background/50 p-2.5 text-center">
                    <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
                    <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Payments */}
            <motion.div
              variants={fadeIn}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-border/50 bg-card p-6"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10">
                <Icon icon="solar:wallet-money-bold-duotone" className="h-5 w-5 text-emerald-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">Smart Payments</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Mobile money integration with MTN, Airtel & Zamtel. Real-time tracking.
              </p>
              <div className="mt-4 space-y-2">
                {["MTN MoMo", "Airtel Money", "Zamtel Kwacha"].map((provider) => (
                  <div key={provider} className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span className="text-xs text-muted-foreground">{provider}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Tenants */}
            <motion.div
              variants={fadeIn}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-border/50 bg-card p-6"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10">
                <Icon icon="solar:users-group-rounded-bold-duotone" className="h-5 w-5 text-blue-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">Tenant Portal</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Tenants manage payments, submit maintenance, and view lease details.
              </p>
              <div className="mt-4 flex -space-x-2">
                {["JM", "KB", "NP", "TM", "+5"].map((initials, i) => (
                  <div
                    key={initials}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-card text-[10px] font-semibold ${
                      i < 4 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {initials}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Analytics — spans 2 cols */}
            <motion.div
              variants={fadeIn}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-border/50 bg-card p-6 lg:col-span-2"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10">
                  <Icon icon="solar:chart-2-bold-duotone" className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Real-Time Analytics</h3>
                  <p className="text-sm text-muted-foreground">Track everything that matters</p>
                </div>
              </div>
              <div className="mt-5 flex items-end gap-1">
                {[35, 52, 40, 68, 45, 72, 58, 80, 62, 85, 70, 92].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t bg-gradient-to-t from-purple-600/50 to-purple-400/20"
                    style={{ height: `${h}px` }}
                  />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>Jan</span>
                <span>Revenue trend</span>
                <span>Dec</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ─── Features Grid ─── */}
      <section className="relative border-t bg-muted/20 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeIn}
            transition={{ duration: 0.5 }}
          >
            <TextShimmer
              as="span"
              className="text-sm font-medium uppercase tracking-widest"
              duration={3}
            >
              Features
            </TextShimmer>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Everything you need to
              <br />
              manage your rentals
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
              One platform designed specifically for the Zambian rental market.
            </p>
          </motion.div>

          <motion.div
            className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={stagger}
          >
            {features.map((feature) => (
                <motion.div
                  key={feature.title}
                  variants={fadeIn}
                  transition={{ duration: 0.4 }}
                  className="rounded-2xl border border-border/50 bg-card p-7 transition-all duration-300 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/[0.03]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                    <Icon icon={feature.solarIcon} className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="mt-5 text-base font-semibold">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
          </motion.div>
        </div>
      </section>

      {/* ─── How It Works with FeatureSteps ─── */}
      <section className="border-t py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FeatureSteps
            features={howItWorksSteps}
            title="Get started in minutes"
            autoPlayInterval={5000}
          />
        </div>
      </section>

      {/* ─── Property Showcase ─── */}
      <section className="border-t bg-muted/10 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeIn}
            transition={{ duration: 0.5 }}
          >
            <TextShimmer
              as="span"
              className="text-sm font-medium uppercase tracking-widest"
              duration={3}
            >
              Trusted by landlords
            </TextShimmer>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Managing properties across Zambia
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              From apartments in Lusaka to houses in Kitwe — MwiniPay works everywhere.
            </p>
          </motion.div>

          <motion.div
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={stagger}
          >
            {[
              {
                src: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80",
                title: "Modern Apartments",
                desc: "Multi-unit complexes",
              },
              {
                src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80",
                title: "Commercial Properties",
                desc: "Office & retail spaces",
              },
              {
                src: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80",
                title: "Residential Homes",
                desc: "Single-family units",
              },
            ].map((img) => (
              <motion.div
                key={img.title}
                variants={fadeIn}
                transition={{ duration: 0.5 }}
                className="group relative overflow-hidden rounded-2xl border border-border/50"
              >
                <img
                  src={img.src}
                  alt={img.title}
                  className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <h3 className="font-semibold text-white">{img.title}</h3>
                  <p className="text-sm text-white/70">{img.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── Interactive Dock Demo ─── */}
      <section className="border-t bg-muted/20 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeIn}
            transition={{ duration: 0.5 }}
          >
            <TextShimmer
              as="span"
              className="text-sm font-medium uppercase tracking-widest"
              duration={3}
            >
              Your tools
            </TextShimmer>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              All your tools, one dock away
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Quick access to everything you need. Manage properties, tenants,
              payments, and more.
            </p>
          </motion.div>

          <motion.div
            className="mt-12 flex justify-center"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Dock
              magnification={70}
              distance={120}
              className="border border-border/50 bg-card shadow-2xl"
            >
              <DockItem>
                <DockLabel>Dashboard</DockLabel>
                <DockIcon>
                  <Icon icon="solar:pie-chart-2-bold-duotone" className="h-full w-full text-primary" />
                </DockIcon>
              </DockItem>
              <DockItem>
                <DockLabel>Properties</DockLabel>
                <DockIcon>
                  <Icon icon="solar:home-angle-bold-duotone" className="h-full w-full text-emerald-500" />
                </DockIcon>
              </DockItem>
              <DockItem>
                <DockLabel>Tenants</DockLabel>
                <DockIcon>
                  <Icon icon="solar:users-group-rounded-bold-duotone" className="h-full w-full text-blue-500" />
                </DockIcon>
              </DockItem>
              <DockItem>
                <DockLabel>Payments</DockLabel>
                <DockIcon>
                  <Icon icon="solar:wallet-money-bold-duotone" className="h-full w-full text-amber-500" />
                </DockIcon>
              </DockItem>
              <DockItem>
                <DockLabel>Maintenance</DockLabel>
                <DockIcon>
                  <Icon icon="solar:sledgehammer-bold-duotone" className="h-full w-full text-red-400" />
                </DockIcon>
              </DockItem>
              <DockItem>
                <DockLabel>Settings</DockLabel>
                <DockIcon>
                  <Icon icon="solar:settings-bold-duotone" className="h-full w-full text-muted-foreground" />
                </DockIcon>
              </DockItem>
            </Dock>
          </motion.div>
        </div>
      </section>

      {/* ─── CTA Section ─── */}
      <section className="border-t py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[hsl(200,15%,5%)] via-[hsl(170,30%,12%)] to-[hsl(162,72%,18%)]"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeIn}
            transition={{ duration: 0.6 }}
          >
            {/* Decorative elements */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-primary/20 blur-[80px]" />
              <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-emerald-400/10 blur-[80px]" />
              <div
                className="absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, white 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />
            </div>

            <div className="relative px-8 py-16 text-center sm:px-16 sm:py-24">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Ready to simplify your
                <br />
                rental management?
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-base text-white/60 sm:text-lg">
                Join landlords across Zambia who are saving time and collecting
                rent faster with MwiniPay.
              </p>
              <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Link href="/register">
                  <Button
                    size="lg"
                    className="h-13 bg-white px-8 text-sm font-medium text-[hsl(200,15%,5%)] shadow-xl hover:bg-white/90"
                  >
                    Get Started Free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-13 border-white/20 px-8 text-sm font-medium text-white hover:bg-white/10 hover:text-white"
                  >
                    Sign in
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Building2 className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">MwiniPay</span>
            </div>
            <div className="flex items-center gap-x-8 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Icon icon="solar:bolt-bold-duotone" className="h-3.5 w-3.5 text-primary/60" />
                Free to start
              </span>
              <span className="flex items-center gap-2">
                <Icon icon="solar:shield-check-bold-duotone" className="h-3.5 w-3.5 text-primary/60" />
                Secure payments
              </span>
              <span className="flex items-center gap-2">
                <Icon icon="solar:phone-calling-bold-duotone" className="h-3.5 w-3.5 text-primary/60" />
                Mobile money ready
              </span>
            </div>
          </div>
          <div className="mt-8 border-t pt-8 text-center text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} MwiniPay. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
