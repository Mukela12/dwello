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
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import type { Payment, Property, Unit } from "@/types";
import { motion } from "framer-motion";
import { CreditCard, Plus, Search } from "lucide-react";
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

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [form, setForm] = useState({
    tenantId: "",
    unitId: "",
    amount: "",
    method: "CASH" as string,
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
  }, []);

  const openRecordDialog = () => {
    api
      .get("/properties")
      .then(({ data }) => setProperties(data))
      .catch(() => toast.error("Failed to load properties"));
    setDialogOpen(true);
  };

  const handleRecord = async () => {
    setSaving(true);
    try {
      await api.post("/payments/record", {
        unitId: form.unitId,
        tenantId: form.tenantId,
        amount: Number(form.amount),
        method: form.method,
        periodMonth: Number(form.periodMonth),
        periodYear: Number(form.periodYear),
      });
      toast.success("Payment recorded");
      setDialogOpen(false);
      setForm({
        tenantId: "",
        unitId: "",
        amount: "",
        method: "CASH",
        periodMonth: String(new Date().getMonth() + 1),
        periodYear: String(new Date().getFullYear()),
      });
      fetchPayments();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to record payment");
    } finally {
      setSaving(false);
    }
  };

  const filtered = payments.filter((p) => {
    const matchesSearch =
      p.tenant?.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.unit?.property?.name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCompleted = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = payments
    .filter((p) => p.status === "PENDING")
    .reduce((sum, p) => sum + p.amount, 0);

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
          <p className="text-sm text-muted-foreground">
            {payments.length} total payments
          </p>
        </div>
        <Button onClick={openRecordDialog}>
          <Plus className="mr-2 h-4 w-4" /> Record Payment
        </Button>
      </motion.div>

      {/* Summary cards */}
      <motion.div className="grid gap-4 sm:grid-cols-3" variants={stagger}>
        <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
          <Card className="transition-all duration-200 hover:border-primary/20 hover:shadow-md">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Total Collected</p>
              <p className="mt-1 text-xl font-bold text-emerald-600">
                {formatCurrency(totalCompleted)}
              </p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
          <Card className="transition-all duration-200 hover:border-primary/20 hover:shadow-md">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="mt-1 text-xl font-bold text-amber-600">
                {formatCurrency(totalPending)}
              </p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
          <Card className="transition-all duration-200 hover:border-primary/20 hover:shadow-md">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Transactions</p>
              <p className="mt-1 text-xl font-bold">{payments.length}</p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Filters */}
      <motion.div className="flex flex-col gap-3 sm:flex-row" variants={fadeIn} transition={{ duration: 0.4 }}>
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by tenant or property..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="FAILED">Failed</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Payments table */}
      {filtered.length === 0 ? (
        <motion.div
          className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed text-muted-foreground"
          variants={fadeIn}
          transition={{ duration: 0.4 }}
        >
          <CreditCard className="mb-2 h-8 w-8 opacity-40" />
          <p className="font-medium">No payments found</p>
        </motion.div>
      ) : (
        <motion.div variants={fadeIn} transition={{ duration: 0.5 }}>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tenant</TableHead>
                  <TableHead>Property / Unit</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((payment) => {
                  const cfg = statusConfig[payment.status] || statusConfig.PENDING;
                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">
                        {payment.tenant?.name || "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {payment.unit?.property?.name} - {payment.unit?.name}
                      </TableCell>
                      <TableCell>
                        {months[payment.periodMonth - 1]?.slice(0, 3)} {payment.periodYear}
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell className="text-xs capitalize">
                        {payment.method.replace("_", " ").toLowerCase()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={cfg.variant} className="text-[10px]">
                          {payment.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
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

      {/* Record Payment Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Manual Payment</DialogTitle>
            <DialogDescription>Enter the details for this payment.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Unit</Label>
              <Select
                value={form.unitId}
                onValueChange={(unitId) => {
                  let tenantId = "";
                  for (const p of properties) {
                    const unit = p.units?.find((u: Unit) => u.id === unitId);
                    if (unit) {
                      const active = unit.tenancies?.find((t) => t.status === "ACTIVE");
                      if (active) tenantId = active.tenantId;
                      break;
                    }
                  }
                  setForm({ ...form, unitId, tenantId });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a unit" />
                </SelectTrigger>
                <SelectContent>
                  {properties.flatMap((p) =>
                    (p.units || [])
                      .filter((u: Unit) => u.status === "OCCUPIED")
                      .map((u: Unit) => (
                        <SelectItem key={u.id} value={u.id}>
                          {p.name} - {u.name}
                        </SelectItem>
                      ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Amount (ZMW)</Label>
              <Input
                type="number"
                placeholder="e.g. 3500"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Payment method</Label>
              <Select value={form.method} onValueChange={(m) => setForm({ ...form, method: m })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CASH">Cash</SelectItem>
                  <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                  <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Month</Label>
                <Select
                  value={form.periodMonth}
                  onValueChange={(m) => setForm({ ...form, periodMonth: m })}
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
                  onChange={(e) => setForm({ ...form, periodYear: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleRecord}
              disabled={saving || !form.unitId || !form.amount}
            >
              {saving ? <Spinner size="sm" className="mr-2" /> : null}
              Record Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
