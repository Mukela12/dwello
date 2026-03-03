"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { PageLoader } from "@/components/ui/loader";
import { Textarea } from "@/components/ui/textarea";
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
import { formatDate } from "@/lib/utils";
import api from "@/lib/api";
import type { MaintenanceRequest } from "@/types";
import { motion } from "framer-motion";
import { Wrench, Search, User, Home, Clock } from "lucide-react";
import { toast } from "sonner";

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const priorityConfig: Record<string, { variant: "destructive" | "secondary" | "outline"; className?: string }> = {
  URGENT: { variant: "destructive" },
  HIGH: { variant: "secondary", className: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400" },
  MEDIUM: { variant: "secondary" },
  LOW: { variant: "outline" },
};

const statusConfig: Record<string, string> = {
  OPEN: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
  IN_PROGRESS: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  RESOLVED: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
};

export default function MaintenancePage() {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selected, setSelected] = useState<MaintenanceRequest | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updateForm, setUpdateForm] = useState({
    status: "" as string,
    notes: "",
    priority: "" as string,
  });

  const fetchRequests = () => {
    api
      .get("/maintenance")
      .then(({ data }) => setRequests(data))
      .catch(() => toast.error("Failed to load maintenance requests"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const openUpdateDialog = (req: MaintenanceRequest) => {
    setSelected(req);
    setUpdateForm({
      status: req.status,
      notes: req.notes || "",
      priority: req.priority,
    });
    setDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await api.put(`/maintenance/${selected.id}`, updateForm);
      toast.success("Request updated");
      setDialogOpen(false);
      fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to update request");
    } finally {
      setSaving(false);
    }
  };

  const filtered = requests.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.tenant?.name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openCount = requests.filter((r) => r.status === "OPEN").length;
  const inProgressCount = requests.filter((r) => r.status === "IN_PROGRESS").length;

  if (loading) {
    return <PageLoader text="Loading maintenance" />;
  }

  return (
    <motion.div
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={stagger}
    >
      <motion.div variants={fadeIn} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-semibold tracking-tight">Maintenance</h1>
        <p className="text-sm text-muted-foreground">
          {openCount} open, {inProgressCount} in progress
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div className="flex flex-col gap-3 sm:flex-row" variants={fadeIn} transition={{ duration: 0.4 }}>
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search requests..."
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
            <SelectItem value="OPEN">Open</SelectItem>
            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
            <SelectItem value="RESOLVED">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Request list */}
      {filtered.length === 0 ? (
        <motion.div
          className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed text-muted-foreground"
          variants={fadeIn}
          transition={{ duration: 0.4 }}
        >
          <Wrench className="mb-2 h-8 w-8 opacity-40" />
          <p className="font-medium">No maintenance requests</p>
        </motion.div>
      ) : (
        <motion.div className="space-y-3" variants={stagger}>
          {filtered.map((req) => {
            const pCfg = priorityConfig[req.priority] || priorityConfig.LOW;
            return (
              <motion.div key={req.id} variants={fadeIn} transition={{ duration: 0.4 }}>
              <Card
                className="cursor-pointer transition-all duration-200 hover:border-primary/20 hover:shadow-md"
                onClick={() => openUpdateDialog(req)}
              >
                <CardContent className="p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold">{req.title}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {req.description}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" /> {req.tenant?.name || "Unknown"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Home className="h-3 w-3" /> {req.unit?.property?.name} - {req.unit?.name}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {formatDate(req.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={pCfg.variant} className={pCfg.className || ""}>
                        {req.priority}
                      </Badge>
                      <Badge variant="secondary" className={statusConfig[req.status] || ""}>
                        {req.status.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Update Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Request</DialogTitle>
            <DialogDescription>Update the status of this maintenance request.</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="font-medium">{selected.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {selected.description}
                </p>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={updateForm.status}
                  onValueChange={(v) => setUpdateForm({ ...updateForm, status: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OPEN">Open</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={updateForm.priority}
                  onValueChange={(v) => setUpdateForm({ ...updateForm, priority: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="URGENT">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  placeholder="Add notes about this request..."
                  value={updateForm.notes}
                  onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={saving}>
              {saving ? <Spinner size="sm" className="mr-2" /> : null}
              Update Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
