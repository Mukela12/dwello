"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/loader";
import { useAuthStore } from "@/stores/auth-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import api from "@/lib/api";
import type { DashboardStats } from "@/types";
import {
  Building2,
  CreditCard,
  Wrench,
  TrendingUp,
  AlertTriangle,
  Home,
  DollarSign,
  ArrowRight,
  ArrowUpRight,
  Users,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    api
      .get("/dashboard/landlord")
      .then(({ data }) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <PageLoader text="Loading dashboard" />;
  }

  if (!stats) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2 text-muted-foreground">
        <Building2 className="h-10 w-10 opacity-40" />
        <p className="font-medium">Could not load dashboard data</p>
        <p className="text-sm">Check your connection and try again</p>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Properties",
      value: stats.totalProperties,
      icon: Home,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      href: "/properties",
    },
    {
      label: "Monthly Revenue",
      value: formatCurrency(stats.monthlyRevenue),
      icon: DollarSign,
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-600 dark:text-emerald-400",
      href: "/payments",
    },
    {
      label: "Occupancy Rate",
      value: `${stats.occupancyRate}%`,
      subtitle: `${stats.occupiedUnits} of ${stats.totalUnits} units`,
      icon: TrendingUp,
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-600 dark:text-blue-400",
      href: "/properties",
    },
    {
      label: "Overdue",
      value: stats.overdueCount,
      icon: AlertTriangle,
      iconBg: stats.overdueCount > 0 ? "bg-red-500/10" : "bg-emerald-500/10",
      iconColor: stats.overdueCount > 0
        ? "text-red-600 dark:text-red-400"
        : "text-emerald-600 dark:text-emerald-400",
      href: "/payments",
    },
  ];

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <motion.div
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={stagger}
    >
      {/* Welcome header */}
      <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome back, {firstName}
        </h1>
        <p className="text-sm text-muted-foreground">
          Here&apos;s how your portfolio is performing
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        variants={stagger}
      >
        {statCards.map((stat) => (
          <motion.div key={stat.label} variants={fadeIn} transition={{ duration: 0.4 }}>
            <Link href={stat.href}>
              <Card className="group border-border/60 transition-all duration-200 hover:border-primary/20 hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <p className="text-2xl font-semibold tracking-tight">
                        {stat.value}
                      </p>
                      {stat.subtitle && (
                        <p className="text-xs text-muted-foreground">
                          {stat.subtitle}
                        </p>
                      )}
                    </div>
                    <div className={`rounded-xl p-2.5 transition-colors duration-200 ${stat.iconBg}`}>
                      <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts + Recent Payments */}
      <motion.div
        className="grid gap-6 lg:grid-cols-5"
        variants={stagger}
      >
        {/* Revenue Chart */}
        <motion.div className="lg:col-span-3" variants={fadeIn} transition={{ duration: 0.5 }}>
          <Card className="border-border/60">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Revenue History
              </CardTitle>
              <Link href="/payments">
                <Button variant="ghost" size="sm" className="h-8 text-xs">
                  View all <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.revenueHistory}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-border"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      className="text-xs"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      className="text-xs"
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid hsl(var(--border))",
                        background: "hsl(var(--card))",
                        fontSize: "13px",
                        boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
                      }}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="hsl(var(--primary))"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Payments */}
        <motion.div className="lg:col-span-2" variants={fadeIn} transition={{ duration: 0.5 }}>
          <Card className="border-border/60">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Recent Payments
              </CardTitle>
              <Link href="/payments">
                <Button variant="ghost" size="sm" className="h-8 text-xs">
                  View all <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {stats.recentPayments.length === 0 ? (
                <div className="flex h-[240px] flex-col items-center justify-center text-muted-foreground">
                  <CreditCard className="mb-2 h-8 w-8 opacity-30" />
                  <p className="text-sm">No payments yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.recentPayments.map((payment: any) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between rounded-lg p-2 transition-colors hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {payment.tenant?.name
                            ?.split(" ")
                            .map((n: string) => n[0])
                            .join("")
                            .slice(0, 2) || "?"}
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {payment.tenant?.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {payment.unit?.property?.name}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">
                          {formatCurrency(payment.amount)}
                        </p>
                        <Badge
                          variant={
                            payment.status === "COMPLETED"
                              ? "default"
                              : payment.status === "PENDING"
                                ? "secondary"
                                : "destructive"
                          }
                          className="mt-0.5 text-[10px]"
                        >
                          {payment.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Quick Actions + Bottom stats */}
      <motion.div className="grid gap-4 sm:grid-cols-3" variants={stagger}>
        <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
          <Card className="group border-border/60 transition-all duration-200 hover:border-amber-500/20 hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-amber-500/10 p-3 transition-colors group-hover:bg-amber-500/15">
                <Wrench className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold tracking-tight">
                  {stats.openMaintenance}
                </p>
                <p className="text-sm text-muted-foreground">
                  Open maintenance
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
          <Card className="group border-border/60 transition-all duration-200 hover:border-blue-500/20 hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-blue-500/10 p-3 transition-colors group-hover:bg-blue-500/15">
                <CreditCard className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-semibold tracking-tight">
                  {formatCurrency(stats.expectedRevenue)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Expected revenue
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
          <Card className="group border-border/60 transition-all duration-200 hover:border-primary/20 hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-primary/10 p-3 transition-colors group-hover:bg-primary/15">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-semibold tracking-tight">
                  {stats.occupiedUnits}
                </p>
                <p className="text-sm text-muted-foreground">
                  Active tenants
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
