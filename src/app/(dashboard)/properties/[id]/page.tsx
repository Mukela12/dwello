"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
import { formatCurrency } from "@/lib/utils";
import api from "@/lib/api";
import type { Property, Unit } from "@/types";
import {
  ArrowLeft,
  Plus,
  Home,
  MapPin,
  BedDouble,
  Bath,
  User,
  Building2,
} from "lucide-react";
import { toast } from "sonner";

const statusConfig: Record<string, { variant: "outline" | "default" | "secondary"; className: string }> = {
  VACANT: { variant: "outline", className: "border-emerald-500 text-emerald-600" },
  OCCUPIED: { variant: "default", className: "bg-blue-600" },
  MAINTENANCE: { variant: "secondary", className: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400" },
};

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    rentAmount: "",
    bedrooms: "1",
    bathrooms: "1",
  });

  const fetchProperty = () => {
    api
      .get(`/properties/${id}`)
      .then(({ data }) => setProperty(data))
      .catch(() => toast.error("Failed to load property"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const handleAddUnit = async () => {
    setSaving(true);
    try {
      await api.post(`/properties/${id}/units`, {
        name: form.name,
        rentAmount: Number(form.rentAmount),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
      });
      toast.success("Unit added successfully");
      setDialogOpen(false);
      setForm({ name: "", rentAmount: "", bedrooms: "1", bathrooms: "1" });
      fetchProperty();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to add unit");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading property" />;
  }

  if (!property) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-muted-foreground">
        <Building2 className="mb-2 h-10 w-10" />
        <p>Property not found</p>
        <Link href="/properties" className="mt-2 text-sm text-primary underline">
          Back to properties
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back link + Header */}
      <div>
        <Link
          href="/properties"
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to properties
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">{property.name}</h1>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" /> {property.address}, {property.city}
            </p>
            <Badge variant="secondary" className="mt-2 capitalize text-xs">
              {property.type.toLowerCase()}
            </Badge>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Add Unit
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Unit</DialogTitle>
                <DialogDescription>Add a unit to this property.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Unit name</Label>
                  <Input
                    placeholder="e.g. Unit A1"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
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
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Bedrooms</Label>
                    <Input
                      type="number"
                      min="0"
                      value={form.bedrooms}
                      onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Bathrooms</Label>
                    <Input
                      type="number"
                      min="0"
                      value={form.bathrooms}
                      onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleAddUnit}
                  disabled={saving || !form.name || !form.rentAmount}
                >
                  {saving ? <Spinner size="sm" className="mr-2" /> : null}
                  Add Unit
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Units grid */}
      {property.units.length === 0 ? (
        <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed text-muted-foreground">
          <Home className="mb-2 h-8 w-8" />
          <p className="font-medium">No units yet</p>
          <p className="text-sm">Add your first unit to this property</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {property.units.map((unit: Unit) => {
            const config = statusConfig[unit.status] || statusConfig.VACANT;
            const activeTenancy = unit.tenancies?.find((t) => t.status === "ACTIVE");

            return (
              <Card key={unit.id} className="transition-shadow hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold">{unit.name}</h3>
                    <Badge variant={config.variant} className={config.className}>
                      {unit.status}
                    </Badge>
                  </div>

                  <p className="mt-3 text-lg font-bold text-emerald-600">
                    {formatCurrency(unit.rentAmount)}
                    <span className="text-xs font-normal text-muted-foreground"> /month</span>
                  </p>

                  <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <BedDouble className="h-3.5 w-3.5" /> {unit.bedrooms} bed
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath className="h-3.5 w-3.5" /> {unit.bathrooms} bath
                    </span>
                  </div>

                  {activeTenancy?.tenant && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-sm">{activeTenancy.tenant.name}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
