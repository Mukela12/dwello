"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { FullPageLoader } from "@/components/ui/loader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import { Building2, Smartphone, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface PaymentLink {
  tenantName: string;
  propertyName: string;
  unitName: string;
  rentAmount: number;
  landlordName: string;
}

export default function PublicPayPage() {
  const params = useParams();
  const id = params.id as string;

  const [info, setInfo] = useState<PaymentLink | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [checking, setChecking] = useState(false);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "pending" | "completed" | "failed">("idle");
  const [form, setForm] = useState({
    phoneNumber: "",
    provider: "AIRTEL" as string,
    periodMonth: String(new Date().getMonth() + 1),
    periodYear: String(new Date().getFullYear()),
  });

  useEffect(() => {
    axios
      .get(`${API_URL}/payments/link/${id}`)
      .then(({ data }) => setInfo(data))
      .catch(() => toast.error("Invalid or expired payment link"))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePay = async () => {
    setPaying(true);
    try {
      const { data } = await axios.post(`${API_URL}/payments/link/${id}/pay`, {
        phoneNumber: form.phoneNumber,
        provider: form.provider,
        periodMonth: Number(form.periodMonth),
        periodYear: Number(form.periodYear),
      });
      setPaymentId(data.paymentId);
      setStatus("pending");
      toast.success("Check your phone for the payment prompt");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to initiate payment");
    } finally {
      setPaying(false);
    }
  };

  const checkStatus = async () => {
    if (!paymentId) return;
    setChecking(true);
    try {
      const { data } = await axios.get(`${API_URL}/payments/${paymentId}/status`);
      if (data.status === "COMPLETED") {
        setStatus("completed");
        toast.success("Payment successful!");
      } else if (data.status === "FAILED") {
        setStatus("failed");
        toast.error("Payment failed");
      } else {
        toast.info("Still processing. Check your phone.");
      }
    } catch {
      toast.error("Could not check status");
    } finally {
      setChecking(false);
    }
  };

  if (loading) {
    return <FullPageLoader text="Loading payment" />;
  }

  if (!info) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 text-muted-foreground">
        <XCircle className="mb-2 h-10 w-10" />
        <p className="font-medium">Invalid payment link</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Building2 className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">Pay Rent</CardTitle>
          <p className="text-sm text-muted-foreground">
            {info.propertyName} - {info.unitName}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {status === "completed" ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <CheckCircle className="h-12 w-12 text-emerald-600" />
              <p className="text-lg font-semibold">Payment Successful!</p>
              <p className="text-sm text-muted-foreground">
                Thank you, {info.tenantName}
              </p>
            </div>
          ) : status === "failed" ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <XCircle className="h-12 w-12 text-destructive" />
              <p className="text-lg font-semibold">Payment Failed</p>
              <Button onClick={() => { setStatus("idle"); setPaymentId(null); }}>
                Try Again
              </Button>
            </div>
          ) : (
            <>
              <div className="rounded-lg bg-muted/50 p-4 text-center">
                <p className="text-sm text-muted-foreground">Amount due</p>
                <p className="text-3xl font-bold text-emerald-600">
                  {formatCurrency(info.rentAmount)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Managed by {info.landlordName}
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Phone number</Label>
                  <Input
                    placeholder="e.g. 0977123456"
                    value={form.phoneNumber}
                    onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Provider</Label>
                  <Select
                    value={form.provider}
                    onValueChange={(v) => setForm({ ...form, provider: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AIRTEL">Airtel Money</SelectItem>
                      <SelectItem value="MTN">MTN MoMo</SelectItem>
                      <SelectItem value="ZAMTEL">Zamtel Kwacha</SelectItem>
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

              {status === "pending" ? (
                <Button onClick={checkStatus} disabled={checking} className="w-full">
                  {checking ? <Spinner size="sm" className="mr-2" /> : null}
                  Check Payment Status
                </Button>
              ) : (
                <Button
                  onClick={handlePay}
                  disabled={paying || !form.phoneNumber}
                  className="w-full"
                >
                  {paying ? <Spinner size="sm" className="mr-2" /> : (
                    <Smartphone className="mr-2 h-4 w-4" />
                  )}
                  Pay Now
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
