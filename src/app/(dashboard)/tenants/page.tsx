"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatDate } from "@/lib/utils";
import api from "@/lib/api";
import type { Property, Unit } from "@/types";
import { motion } from "framer-motion";
import {
  Plus,
  Users,
  Search,
  Mail,
  Phone,
  Home,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

interface TenantRow {
  id: string;
  name: string;
  email: string;
  phone?: string;
  propertyName?: string;
  unitName?: string;
  rentAmount?: number;
  leaseStart?: string;
}

export default function TenantsPage() {
  const [tenants, setTenants] = useState<TenantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [availableUnits, setAvailableUnits] = useState<Unit[]>([]);
  const [form, setForm] = useState({
    email: "",
    unitId: "",
    rentAmount: "",
    leaseStart: "",
  });

  const fetchTenants = () => {
    api
      .get("/tenants")
      .then(({ data }) => setTenants(data))
      .catch(() => toast.error("Failed to load tenants"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const openInviteDialog = () => {
    api
      .get("/properties")
      .then(({ data }) => {
        setProperties(data);
        const units: Unit[] = [];
        data.forEach((p: Property) => {
          p.units
            ?.filter((u: Unit) => u.status === "VACANT")
            .forEach((u: Unit) => {
              units.push({ ...u, property: p });
            });
        });
        setAvailableUnits(units);
      })
      .catch(() => toast.error("Failed to load properties"));
    setDialogOpen(true);
  };

  const handleInvite = async () => {
    setSaving(true);
    try {
      await api.post("/tenants/invite", {
        email: form.email,
        unitId: form.unitId,
        rentAmount: Number(form.rentAmount),
        leaseStart: form.leaseStart,
      });
      toast.success("Tenant invited successfully");
      setDialogOpen(false);
      setForm({ email: "", unitId: "", rentAmount: "", leaseStart: "" });
      fetchTenants();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to invite tenant");
    } finally {
      setSaving(false);
    }
  };

  const handleUnitSelect = (unitId: string) => {
    const unit = availableUnits.find((u) => u.id === unitId);
    setForm({
      ...form,
      unitId,
      rentAmount: unit ? String(unit.rentAmount) : form.rentAmount,
    });
  };

  const filtered = tenants.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <PageLoader text="Loading tenants" />;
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
          <h1 className="text-2xl font-semibold tracking-tight">Tenants</h1>
          <p className="text-sm text-muted-foreground">
            {tenants.length} {tenants.length === 1 ? "tenant" : "tenants"}
          </p>
        </div>
        <Button onClick={openInviteDialog}>
          <Plus className="mr-2 h-4 w-4" /> Invite Tenant
        </Button>
      </motion.div>

      {/* Search */}
      <motion.div className="relative max-w-sm" variants={fadeIn} transition={{ duration: 0.4 }}>
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name or email..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </motion.div>

      {/* Invite Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Tenant</DialogTitle>
            <DialogDescription>Send an email invitation to a new tenant.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Email address</Label>
              <Input
                type="email"
                placeholder="tenant@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Assign to unit</Label>
              <Select value={form.unitId} onValueChange={handleUnitSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a vacant unit" />
                </SelectTrigger>
                <SelectContent>
                  {availableUnits.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-muted-foreground">
                      No vacant units available
                    </div>
                  ) : (
                    availableUnits.map((unit) => (
                      <SelectItem key={unit.id} value={unit.id}>
                        {unit.property?.name} - {unit.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Rent amount (ZMW)</Label>
              <Input
                type="number"
                placeholder="e.g. 3500"
                value={form.rentAmount}
                onChange={(e) => setForm({ ...form, rentAmount: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Lease start date</Label>
              <Input
                type="date"
                value={form.leaseStart}
                onChange={(e) => setForm({ ...form, leaseStart: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleInvite}
              disabled={saving || !form.email || !form.unitId || !form.rentAmount || !form.leaseStart}
            >
              {saving ? <Spinner size="sm" className="mr-2" /> : null}
              Send Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tenant cards */}
      {filtered.length === 0 ? (
        <motion.div
          className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed text-muted-foreground"
          variants={fadeIn}
          transition={{ duration: 0.4 }}
        >
          <Users className="mb-2 h-8 w-8 opacity-40" />
          <p className="font-medium">No tenants found</p>
          <p className="text-sm">Invite your first tenant to get started</p>
        </motion.div>
      ) : (
        <motion.div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" variants={stagger}>
          {filtered.map((tenant) => (
            <motion.div key={tenant.id} variants={fadeIn} transition={{ duration: 0.4 }}>
            <Link href={`/tenants/${tenant.id}`}>
              <Card className="cursor-pointer transition-all duration-200 hover:border-primary/20 hover:shadow-md">
                <CardContent className="p-5">
                  <h3 className="font-semibold">{tenant.name}</h3>
                  <div className="mt-2 space-y-1.5">
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="h-3 w-3" /> {tenant.email}
                    </p>
                    {tenant.phone && (
                      <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Phone className="h-3 w-3" /> {tenant.phone}
                      </p>
                    )}
                    {tenant.propertyName && (
                      <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Home className="h-3 w-3" /> {tenant.propertyName} - {tenant.unitName}
                      </p>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    {tenant.rentAmount ? (
                      <span className="text-sm font-semibold text-emerald-600">
                        {formatCurrency(tenant.rentAmount)}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">No active lease</span>
                    )}
                    {tenant.leaseStart && (
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Calendar className="h-3 w-3" /> {formatDate(tenant.leaseStart)}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
