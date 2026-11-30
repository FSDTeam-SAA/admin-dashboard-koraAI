"use client";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthCard } from "@/components/auth-card";
import { userApi } from "@/lib/api";

// Invited staff land here (via proxy.ts) until they replace their temporary password.
export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await userApi.changePassword({ currentPassword, newPassword, confirmNewPassword });
      toast.success("Password updated. Sign in with your new password.");
      // Changing the password revokes existing sessions, so start a fresh one.
      await signOut({ callbackUrl: "/login" });
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(message || "Failed to change password");
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Choose your password"
      description="You signed in with a temporary password. Set your own password to continue."
    >
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field">
          <Label htmlFor="current-password">Temporary password</Label>
          <Input
            id="current-password"
            autoComplete="current-password"
            type="password"
            placeholder="Enter the temporary password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>

        <div className="auth-field">
          <Label htmlFor="new-password">New password</Label>
          <div className="auth-password">
            <Input
              id="new-password"
              autoComplete="new-password"
              type={showPwd ? "text" : "password"}
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              className="pr-10"
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)}
              aria-label={showPwd ? "Hide password" : "Show password"}
              aria-pressed={showPwd}
              className="auth-password-toggle">
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <p className="auth-hint">Use at least 6 characters, different from the temporary password.</p>

        <div className="auth-field">
          <Label htmlFor="confirm-password">Confirm new password</Label>
          <Input
            id="confirm-password"
            autoComplete="new-password"
            type="password"
            placeholder="Confirm new password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            required
          />
        </div>

        <Button type="submit" className="auth-submit" disabled={loading}>
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Set password"}
        </Button>
      </form>

      <button type="button" className="auth-back" onClick={() => signOut({ callbackUrl: "/login" })}>
        <LogOut className="w-4 h-4" />
        Sign out
      </button>
    </AuthCard>
  );
}
