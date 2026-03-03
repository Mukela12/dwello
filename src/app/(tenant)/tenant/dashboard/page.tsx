"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageLoader } from "@/components/ui/loader";
import { useAuthStore } from "@/stores/auth-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import api from "@/lib/api";
import type { TenantDashboard } from "@/types";
import {
  Home,
  CreditCard,
  Wrench,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Calendar,
  Building2,
} from "lucide-react";
import { toast } from "sonner";

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

export default function TenantDashboardPage() {
  const [data, setData] = useState<TenantDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    api
      .get("/dashboard/tenant")
      .then(({ data }) => setData(data))
      .catch(() => toast.error("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <PageLoader text="Loading dashboard" />;
  }

  if (!data) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2 text-muted-foreground">
        <Building2 className="h-10 w-10 opacity-40" />
        <p className="font-medium">Could not load dashboard data</p>
        <p className="text-sm">Check your connection and try again</p>
      </div>
    );
  }

  const { tenancy, recentPayments, openRequests } = data;
  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <motion.div
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={stagger}
    >
      <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome back, {firstName}
        </h1>
        <p className="text-sm text-muted-foreground">
          Here&apos;s an overview of your tenancy
        </p>
      </motion.div>

      {tenancy ? (
        <motion.div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          variants={stagger}
        >
          <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
            <Card className="border-border/60 transition-all duration-200 hover:shadow-md">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Property</p>
                    <p className="font-semibold">{tenancy.unit.property.name}</p>
                    <p className="text-xs text-muted-foreground">{tenancy.unit.name}</p>
                  </div>
                  <div className="rounded-xl bg-primary/10 p-2.5">
                    <Home className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
            <Card className="border-border/60 transition-all duration-200 hover:shadow-md">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Monthly Rent</p>
                    <p className="text-xl font-semibold text-primary">
                      {formatCurrency(tenancy.rentAmount)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-500/10 p-2.5">
                    <CreditCard className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
            <Card className="border-border/60 transition-all duration-200 hover:shadow-md">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">This Month</p>
                    {tenancy.currentMonthPaid ? (
                      <div className="flex items-center gap-1.5">
                        <CheckCircle className="h-5 w-5 text-emerald-600" />
                        <span className="font-semibold text-emerald-600">Paid</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <AlertCircle className="h-5 w-5 text-amber-600" />
                        <span className="font-semibold text-amber-600">Due</span>
                      </div>
                    )}
                  </div>
                  <div className={`rounded-xl p-2.5 ${tenancy.currentMonthPaid ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
                    <Calendar className={`h-5 w-5 ${tenancy.currentMonthPaid ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
            <Link href="/tenant/maintenance">
              <Card className="border-border/60 transition-all duration-200 hover:border-blue-500/20 hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Open Requests</p>
                      <p className="text-xl font-semibold">{openRequests}</p>
                    </div>
                    <div className="rounded-xl bg-blue-500/10 p-2.5">
                      <Wrench className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        </motion.div>
      ) : (
        <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
          <Card className="border-border/60">
            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Home className="mb-2 h-10 w-10 opacity-40" />
              <p className="font-medium">No active tenancy</p>
              <p className="text-sm">Contact your landlord to get set up</p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Pay rent CTA */}
      {tenancy && !tenancy.currentMonthPaid && (
        <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
          <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/20">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="font-semibold">Rent payment due</p>
                <p className="text-sm text-muted-foreground">
                  Next due: {formatDate(tenancy.nextPaymentDue)}
                </p>
              </div>
              <Link href="/tenant/payments">
                <Button>
                  Pay Now <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Recent payments */}
      <motion.div variants={fadeIn} transition={{ duration: 0.5 }}>
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Recent Payments
            </CardTitle>
            <Link href="/tenant/payments">
              <Button variant="ghost" size="sm" className="h-8 text-xs">
                View all <ArrowRight className="ml-1 h-3 w-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentPayments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <CreditCard className="mb-2 h-8 w-8 opacity-30" />
                <p className="text-sm">No payments yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentPayments.slice(0, 5).map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between rounded-lg border border-border/60 p-3 transition-colors hover:bg-muted/30"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {new Date(0, payment.periodMonth - 1).toLocaleString("en", { month: "long" })}{" "}
                        {payment.periodYear}
                      </p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {payment.method.replace("_", " ").toLowerCase()}
                      </p>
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
  );
}
