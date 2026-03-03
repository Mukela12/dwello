"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { PageLoader } from "@/components/ui/loader";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";
import api from "@/lib/api";
import type { Payment, TenantDashboard } from "@/types";
import { motion } from "framer-motion";
import { CreditCard, Phone, Smartphone } from "lucide-react";
import { toast } from "sonner";

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const statusConfig: Record<string, { variant: "default" | "secondary" | "destructive" }> = {
  COMPLETED: { variant: "default" },
  PENDING: { variant: "secondary" },
  FAILED: { variant: "destructive" },
};

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function TenantPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paymentInitiated, setPaymentInitiated] = useState(false);
  const [tenancyInfo, setTenancyInfo] = useState<TenantDashboard["tenancy"]>(null);
  const [form, setForm] = useState({
    phoneNumber: "",
    amount: "",
    periodMonth: String(new Date().getMonth() + 1),
    periodYear: String(new Date().getFullYear()),
  });

  const fetchPayments = () => {
    api
      .get("/payments")
      .then(({ data }) => setPayments(data))
      .catch(() => toast.error("Failed to load payments"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPayments();
    // Also fetch tenancy info for rent amount
    api
      .get("/dashboard/tenant")
      .then(({ data }: { data: TenantDashboard }) => {
        setTenancyInfo(data.tenancy);
        if (data.tenancy) {
          setForm((prev) => ({
            ...prev,
            amount: String(data.tenancy!.rentAmount),
          }));
        }
      })
      .catch(() => {});
  }, []);

  const handlePayRent = async () => {
    setPaying(true);
    setPaymentInitiated(false);
    try {
      await api.post("/payments/initiate", {
        phoneNumber: form.phoneNumber,
        amount: Number(form.amount),
        periodMonth: Number(form.periodMonth),
        periodYear: Number(form.periodYear),
      });
      setPaymentInitiated(true);
      toast.success("Payment initiated! Check your phone to complete the transaction.");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to initiate payment");
    } finally {
      setPaying(false);
    }
  };

  const closePayDialog = () => {
    setDialogOpen(false);
    setPaymentInitiated(false);
    if (paymentInitiated) {
      fetchPayments();
    }
  };

  if (loading) {
    return <PageLoader text="Loading payments" />;
  }

  return (
    <motion.div
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={stagger}
    >
      <motion.div
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        variants={fadeIn}
        transition={{ duration: 0.4 }}
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
          <p className="text-sm text-muted-foreground">Your payment history</p>
        </div>
        {tenancyInfo && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <CreditCard className="mr-2 h-4 w-4" /> Pay Rent
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Pay Rent via Mobile Money</DialogTitle>
                <DialogDescription>
                  Enter your mobile money number to pay{" "}
                  {formatCurrency(tenancyInfo.rentAmount)}
                </DialogDescription>
              </DialogHeader>

              {paymentInitiated ? (
                <div className="space-y-4">
                  <div className="flex flex-col items-center justify-center rounded-lg bg-emerald-50 py-8 dark:bg-emerald-950/20">
                    <Smartphone className="mb-3 h-10 w-10 text-emerald-600" />
                    <p className="font-semibold text-emerald-600">Payment Initiated</p>
                    <p className="mt-1 text-center text-sm text-muted-foreground">
                      A prompt has been sent to your phone. Please enter your PIN to
                      complete the payment.
                    </p>
                  </div>
                  <DialogFooter>
                    <Button onClick={closePayDialog}>Done</Button>
                  </DialogFooter>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Phone number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        className="pl-9"
                        placeholder="e.g. 0971234567"
                        value={form.phoneNumber}
                        onChange={(e) =>
                          setForm({ ...form, phoneNumber: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Amount (ZMW)</Label>
                    <Input
                      type="number"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Month</Label>
                      <Select
                        value={form.periodMonth}
                        onValueChange={(v) => setForm({ ...form, periodMonth: v })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {months.map((m, i) => (
                            <SelectItem key={i} value={String(i + 1)}>
                              {m}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Year</Label>
                      <Input
                        type="number"
                        value={form.periodYear}
                        onChange={(e) =>
                          setForm({ ...form, periodYear: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button
                      onClick={handlePayRent}
                      disabled={paying || !form.phoneNumber || !form.amount}
                    >
                      {paying ? (
                        <>
                          <Spinner size="sm" className="mr-2" />
                          Processing...
                        </>
                      ) : (
                        <>Pay {formatCurrency(Number(form.amount) || 0)}</>
                      )}
                    </Button>
                  </DialogFooter>
                </div>
              )}
            </DialogContent>
          </Dialog>
        )}
      </motion.div>

      {/* Payment history */}
      {payments.length === 0 ? (
        <motion.div
          className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed text-muted-foreground"
          variants={fadeIn}
          transition={{ duration: 0.4 }}
        >
          <CreditCard className="mb-2 h-8 w-8 opacity-40" />
          <p className="font-medium">No payments yet</p>
          <p className="text-sm">Your payment history will appear here</p>
        </motion.div>
      ) : (
        <motion.div variants={fadeIn} transition={{ duration: 0.5 }}>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Period</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => {
                  const statusCfg = statusConfig[payment.status] || statusConfig.PENDING;
                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">
                        {months[payment.periodMonth - 1]?.slice(0, 3)} {payment.periodYear}
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell className="capitalize text-muted-foreground">
                        {payment.method.replace("_", " ").toLowerCase()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusCfg.variant} className="text-[10px]">
                          {payment.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground sm:table-cell">
                        {formatDate(payment.paidAt || payment.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
