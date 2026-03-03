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
import { formatCurrency } from "@/lib/utils";
import api from "@/lib/api";
import type { Property } from "@/types";
import { motion } from "framer-motion";
import { Plus, Home, MapPin, Building2, Search } from "lucide-react";
import { toast } from "sonner";

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const propertyTypes = ["APARTMENT", "HOUSE", "COMMERCIAL", "ROOM"] as const;

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    address: "",
    city: "",
    type: "APARTMENT" as string,
  });

  const fetchProperties = () => {
    api
      .get("/properties")
      .then(({ data }) => setProperties(data))
      .catch(() => toast.error("Failed to load properties"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleCreate = async () => {
    setSaving(true);
    try {
      await api.post("/properties", form);
      toast.success("Property created");
      setDialogOpen(false);
      setForm({ name: "", address: "", city: "", type: "APARTMENT" });
      fetchProperties();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to create property");
    } finally {
      setSaving(false);
    }
  };

  const filtered = properties.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.city.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <PageLoader text="Loading properties" />;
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
          <h1 className="text-2xl font-semibold tracking-tight">Properties</h1>
          <p className="text-sm text-muted-foreground">
            {properties.length} {properties.length === 1 ? "property" : "properties"}
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Add Property
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Property</DialogTitle>
              <DialogDescription>Fill in the details to add a new property.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Property name</Label>
                <Input
                  placeholder="e.g. Sunset Apartments"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input
                  placeholder="e.g. Plot 23, Great East Road"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  placeholder="e.g. Lusaka"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <div className="grid grid-cols-2 gap-2">
                  {propertyTypes.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm({ ...form, type: t })}
                      className={`rounded-lg border p-2 text-xs font-medium capitalize transition-colors ${
                        form.type === t
                          ? "border-primary bg-primary/10 text-primary"
                          : "hover:bg-muted"
                      }`}
                    >
                      {t.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={saving || !form.name || !form.address || !form.city}>
                {saving ? <Spinner size="sm" className="mr-2" /> : null}
                Create Property
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Search */}
      <motion.div className="relative max-w-sm" variants={fadeIn} transition={{ duration: 0.4 }}>
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search properties..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </motion.div>

      {/* Property cards */}
      {filtered.length === 0 ? (
        <motion.div
          className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed text-muted-foreground"
          variants={fadeIn}
          transition={{ duration: 0.4 }}
        >
          <Home className="mb-2 h-8 w-8 opacity-40" />
          <p className="font-medium">No properties found</p>
          <p className="text-sm">Add your first property to get started</p>
        </motion.div>
      ) : (
        <motion.div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" variants={stagger}>
          {filtered.map((property) => (
            <motion.div key={property.id} variants={fadeIn} transition={{ duration: 0.4 }}>
              <Link href={`/properties/${property.id}`}>
                <Card className="cursor-pointer transition-all duration-200 hover:border-primary/20 hover:shadow-md">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold">{property.name}</h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" /> {property.address},{" "}
                          {property.city}
                        </p>
                      </div>
                      <Badge variant="secondary" className="shrink-0 capitalize text-[10px]">
                        {property.type.toLowerCase()}
                      </Badge>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                      <div>
                        <p className="text-lg font-bold">{property.totalUnits || 0}</p>
                        <p className="text-[10px] text-muted-foreground">Units</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-emerald-600">
                          {property.occupiedUnits || 0}
                        </p>
                        <p className="text-[10px] text-muted-foreground">Occupied</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-amber-600">
                          {property.vacantUnits || 0}
                        </p>
                        <p className="text-[10px] text-muted-foreground">Vacant</p>
                      </div>
                    </div>
                    {property.monthlyRevenue !== undefined && (
                      <div className="mt-3 rounded-lg bg-muted/50 px-3 py-2 text-center">
                        <p className="text-xs text-muted-foreground">Monthly Revenue</p>
                        <p className="font-semibold text-emerald-600">
                          {formatCurrency(property.monthlyRevenue)}
                        </p>
                      </div>
                    )}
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
