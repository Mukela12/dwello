"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Building2 } from "lucide-react";
import { Icon } from "@iconify/react";
import { ButtonColorful } from "@/components/ui/button-colorful";
import api from "@/lib/api";

function RegisterForm() {
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"LANDLORD" | "TENANT">(
    inviteToken ? "TENANT" : "LANDLORD"
  );
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (inviteToken) {
        const { data } = await api.post("/tenants/accept-invite", {
          token: inviteToken,
          name,
          password,
          phone: phone || undefined,
        });
        localStorage.setItem("mwinipay_token", data.token);
        toast.success("Account created! Welcome to your new home.");
        router.push("/tenant/dashboard");
      } else {
        await register({ email, password, name, phone: phone || undefined, role });
        toast.success("Account created successfully!");
        router.push(role === "LANDLORD" ? "/dashboard" : "/tenant/dashboard");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Mobile logo */}
      <div className="mb-8 flex items-center gap-2.5 lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Building2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold tracking-tight">MwiniPay</span>
        </Link>
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          {inviteToken ? "Accept Invitation" : "Create your account"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {inviteToken
            ? "Set up your tenant account"
            : "Start managing your properties with MwiniPay"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            placeholder="John Mwale"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-11"
          />
        </div>
        {!inviteToken && (
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11"
            />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="phone">Phone number (optional)</Label>
          <Input
            id="phone"
            placeholder="+260 97 XXX XXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Min 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="h-11"
          />
        </div>
        {!inviteToken && (
          <div className="space-y-2">
            <Label>I am a...</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("LANDLORD")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all ${
                  role === "LANDLORD"
                    ? "border-primary bg-primary/5 text-primary shadow-sm"
                    : "border-border hover:border-muted-foreground/20 hover:bg-muted"
                }`}
              >
                <Icon icon="solar:home-angle-bold-duotone" className="h-4 w-4" />
                Landlord
              </button>
              <button
                type="button"
                onClick={() => setRole("TENANT")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all ${
                  role === "TENANT"
                    ? "border-primary bg-primary/5 text-primary shadow-sm"
                    : "border-border hover:border-muted-foreground/20 hover:bg-muted"
                }`}
              >
                <Icon icon="solar:user-bold-duotone" className="h-4 w-4" />
                Tenant
              </button>
            </div>
          </div>
        )}

        <ButtonColorful
          type="submit"
          label={loading ? "Creating..." : inviteToken ? "Accept & Create Account" : "Create account"}
          className="h-11 w-full"
          disabled={loading}
        />

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-end gap-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-1 rounded-full bg-primary"
                  style={{
                    height: "16px",
                    animation: `wave-bars 1.2s ease-in-out ${i * 0.1}s infinite`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
