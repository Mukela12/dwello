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
  DialogTrigger,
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
import {
  Plus,
  Wrench,
  AlertTriangle,
  Clock,
  CheckCircle,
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

const priorityConfig: Record<string, { variant: "secondary" | "outline" | "destructive"; className: string }> = {
  LOW: { variant: "secondary", className: "" },
  MEDIUM: { variant: "outline", className: "" },
  HIGH: { variant: "secondary", className: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400" },
  URGENT: { variant: "destructive", className: "" },
};

const statusConfig: Record<string, { className: string; icon: typeof Clock; label: string }> = {
  OPEN: { className: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400", icon: AlertTriangle, label: "Open" },
  IN_PROGRESS: { className: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400", icon: Clock, label: "In Progress" },
  RESOLVED: { className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400", icon: CheckCircle, label: "Resolved" },
};

export default function TenantMaintenancePage() {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    imageUrl: "",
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

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const images = form.imageUrl.trim() ? [form.imageUrl.trim()] : [];
      await api.post("/maintenance", {
        title: form.title,
        description: form.description,
        priority: form.priority,
        images,
      });
      toast.success("Request submitted successfully");
      setDialogOpen(false);
      setForm({ title: "", description: "", priority: "MEDIUM", imageUrl: "" });
      fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to submit request");
    } finally {
      setSaving(false);
    }
  };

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
      <motion.div
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        variants={fadeIn}
        transition={{ duration: 0.4 }}
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Maintenance</h1>
          <p className="text-sm text-muted-foreground">
            {requests.length} {requests.length === 1 ? "request" : "requests"}
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> New Request
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Maintenance Request</DialogTitle>
              <DialogDescription>Describe the issue you need fixed.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  placeholder="e.g. Leaking faucet in kitchen"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Describe the issue in detail..."
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={form.priority}
                  onValueChange={(v) => setForm({ ...form, priority: v })}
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
                <Label>Image URL (optional)</Label>
                <Input
                  placeholder="https://example.com/photo.jpg"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={saving || !form.title || !form.description}
              >
                {saving ? <Spinner size="sm" className="mr-2" /> : null}
                Submit Request
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Requests list */}
      {requests.length === 0 ? (
        <motion.div
          className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed text-muted-foreground"
          variants={fadeIn}
          transition={{ duration: 0.4 }}
        >
          <Wrench className="mb-2 h-8 w-8 opacity-40" />
          <p className="font-medium">No maintenance requests</p>
          <p className="text-sm">Submit a request when something needs fixing</p>
        </motion.div>
      ) : (
        <motion.div className="space-y-3" variants={stagger}>
          {requests.map((req) => {
            const priCfg = priorityConfig[req.priority] || priorityConfig.MEDIUM;
            const staCfg = statusConfig[req.status] || statusConfig.OPEN;
            const StatusIcon = staCfg.icon;

            return (
              <motion.div key={req.id} variants={fadeIn} transition={{ duration: 0.4 }}>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 rounded-lg p-2 ${staCfg.className}`}>
                        <StatusIcon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium">{req.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                          {req.description}
                        </p>
                        <p className="mt-2 text-xs text-muted-foreground">
                          Submitted {formatDate(req.createdAt)}
                        </p>
                        {req.notes && (
                          <div className="mt-2 rounded-lg bg-muted/50 p-2">
                            <p className="text-xs font-medium text-muted-foreground">
                              Landlord notes:
                            </p>
                            <p className="text-sm">{req.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <Badge variant={priCfg.variant} className={priCfg.className}>
                        {req.priority}
                      </Badge>
                      <Badge variant="secondary" className={staCfg.className}>
                        {staCfg.label}
                      </Badge>
                    </div>
                  </div>

                  {req.images.length > 0 && (
                    <div className="mt-3 flex gap-2 overflow-x-auto">
                      {req.images.map((img, i) => (
                        <img
                          key={i}
                          src={img}
                          alt={`Attachment ${i + 1}`}
                          className="h-16 w-16 rounded-lg border object-cover"
                        />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}
