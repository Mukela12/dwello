"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { PageLoader } from "@/components/ui/loader";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
import type { Payment, MaintenanceRequest } from "@/types";
import {
  ArrowLeft,
  Mail,
  Phone,
  Home,
  Calendar,
  CreditCard,
  Wrench,
  UserX,
  User,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

interface TenantDetail {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  tenancy?: {
    id: string;
    propertyName: string;
    unitName: string;
    rentAmount: number;
    leaseStart: string;
    leaseEnd?: string;
    status: string;
    deposit: number;
    paymentDay: number;
  };
  payments: Payment[];
  maintenanceRequests: MaintenanceRequest[];
}

const paymentStatusConfig: Record<string, { variant: "default" | "secondary" | "destructive" }> = {
  COMPLETED: { variant: "default" },
  PENDING: { variant: "secondary" },
  FAILED: { variant: "destructive" },
};

const maintenanceStatusConfig: Record<string, string> = {
  OPEN: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
  IN_PROGRESS: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  RESOLVED: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
};

export default function TenantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [tenant, setTenant] = useState<TenantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [endDialogOpen, setEndDialogOpen] = useState(false);
  const [ending, setEnding] = useState(false);

  useEffect(() => {
    api
      .get(`/tenants/${id}`)
      .then(({ data }) => setTenant(data))
      .catch(() => toast.error("Failed to load tenant"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleEndTenancy = async () => {
    if (!tenant?.tenancy) return;
    setEnding(true);
    try {
      await api.put(`/tenancies/${tenant.tenancy.id}/terminate`);
      toast.success("Tenancy ended successfully");
      setEndDialogOpen(false);
      router.push("/tenants");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to end tenancy");
    } finally {
      setEnding(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading tenant" />;
  }

  if (!tenant) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-muted-foreground">
        <User className="mb-2 h-10 w-10" />
        <p>Tenant not found</p>
        <Link href="/tenants" className="mt-2 text-sm text-primary underline">
          Back to tenants
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        href="/tenants"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to tenants
      </Link>

      {/* Profile + Tenancy */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tenant Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <User className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold">{tenant.name}</p>
                <p className="text-xs text-muted-foreground">
                  Member since {formatDate(tenant.createdAt)}
                </p>
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <p className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" /> {tenant.email}
              </p>
              {tenant.phone && (
                <p className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" /> {tenant.phone}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tenancy card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Tenancy Info</CardTitle>
            {tenant.tenancy?.status === "ACTIVE" && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setEndDialogOpen(true)}
              >
                <UserX className="mr-2 h-3.5 w-3.5" /> End Tenancy
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {tenant.tenancy ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge
                    variant={tenant.tenancy.status === "ACTIVE" ? "default" : "secondary"}
                  >
                    {tenant.tenancy.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Home className="h-3.5 w-3.5" /> Property
                  </span>
                  <span className="text-sm font-medium">
                    {tenant.tenancy.propertyName} - {tenant.tenancy.unitName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <CreditCard className="h-3.5 w-3.5" /> Rent
                  </span>
                  <span className="text-sm font-semibold text-emerald-600">
                    {formatCurrency(tenant.tenancy.rentAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" /> Lease start
                  </span>
                  <span className="text-sm">{formatDate(tenant.tenancy.leaseStart)}</span>
                </div>
                {tenant.tenancy.leaseEnd && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Lease end</span>
                    <span className="text-sm">{formatDate(tenant.tenancy.leaseEnd)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Deposit</span>
                  <span className="text-sm">{formatCurrency(tenant.tenancy.deposit)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Payment day</span>
                  <span className="text-sm">{tenant.tenancy.paymentDay}th of each month</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-muted-foreground">
                <Home className="mb-2 h-8 w-8" />
                <p className="text-sm">No active tenancy</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Payment history */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          {tenant.payments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <CreditCard className="mb-2 h-8 w-8" />
              <p className="text-sm">No payments yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Period</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenant.payments.map((payment) => {
                  const statusCfg = paymentStatusConfig[payment.status] || paymentStatusConfig.PENDING;
                  return (
                    <TableRow key={payment.id}>
                      <TableCell>
                        {new Date(0, payment.periodMonth - 1).toLocaleString("en", { month: "short" })}{" "}
                        {payment.periodYear}
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell className="text-xs capitalize">
                        {payment.method.replace("_", " ").toLowerCase()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusCfg.variant} className="text-[10px]">
                          {payment.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(payment.paidAt || payment.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Maintenance requests */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Maintenance Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {tenant.maintenanceRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Wrench className="mb-2 h-8 w-8" />
              <p className="text-sm">No maintenance requests</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tenant.maintenanceRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{req.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(req.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        req.priority === "URGENT" ? "destructive" :
                        req.priority === "HIGH" ? "secondary" :
                        "outline"
                      }
                      className={
                        req.priority === "HIGH"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                          : ""
                      }
                    >
                      {req.priority}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className={maintenanceStatusConfig[req.status] || ""}
                    >
                      {req.status.replace("_", " ")}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* End Tenancy Dialog */}
      <Dialog open={endDialogOpen} onOpenChange={setEndDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>End Tenancy</DialogTitle>
            <DialogDescription>
              Are you sure you want to end the tenancy for {tenant.name}? This will mark the
              unit as vacant and terminate the lease.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-3">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <p className="text-sm text-destructive">This action cannot be undone.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEndDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleEndTenancy} disabled={ending}>
              {ending ? <Spinner size="sm" className="mr-2" /> : null}
              End Tenancy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
