"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Settings as SettingsIcon,
  Bell,
  Shield,
  Mail,
  Smartphone,
  Lock,
  Save,
  Plug,
} from "lucide-react";
import Link from "next/link";

interface NotificationSettings {
  emailNotifications: boolean;
  smsNotifications: boolean;
  filingReminders: boolean;
  expirationAlerts: boolean;
  weeklyReports: boolean;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  emailNotifications: true,
  smsNotifications: false,
  filingReminders: true,
  expirationAlerts: true,
  weeklyReports: true,
};

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: false,
    sessionTimeout: "30",
  });

  // Load settings from Supabase on mount
  useEffect(() => {
    if (!user?.id) return;
    const loadSettings = async () => {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("notification_settings")
          .eq("id", user.id)
          .single();

        if (data?.notification_settings) {
          setSettings({ ...DEFAULT_SETTINGS, ...data.notification_settings });
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setInitialLoading(false);
      }
    };
    loadSettings();
  }, [user?.id]);

  const handleSaveSettings = async () => {
    if (!user?.id) return;
    setLoading(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ notification_settings: settings })
        .eq("id", user.id);

      if (error) throw error;

      toast({
        title: "Settings saved",
        description: "Your preferences have been updated successfully.",
      });
    } catch (err: any) {
      console.error("Failed to save settings:", err);
      toast({
        title: "Failed to save",
        description: err.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!user?.email) return;
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/dashboard/settings`,
      });
      if (error) throw error;
      toast({
        title: "Password reset email sent",
        description: "Check your inbox for a link to reset your password.",
      });
    } catch (err: any) {
      toast({
        title: "Failed to send reset email",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your account settings and preferences</p>
      </div>

      {/* Integrations Banner */}
      <Card className="shadow-md border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg">
                <Plug className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-sm">ELD Integrations</p>
                <p className="text-xs text-slate-500">Connect Samsara, Motive, or Geotab to auto-sync IFTA data</p>
              </div>
            </div>
            <Button asChild variant="outline" size="sm" className="border-orange-300">
              <Link href="/dashboard/settings/integrations">
                Manage Integrations
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="notifications" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger value="preferences">
            <SettingsIcon className="h-4 w-4 mr-2" />
            Preferences
          </TabsTrigger>
        </TabsList>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4">
          <Card className="shadow-lg">
            <CardHeader className="border-b bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg">
                  <Bell className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle>Notification Preferences</CardTitle>
                  <CardDescription>
                    Choose how you want to be notified about important events
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Email Notifications */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="email-notifications">Email Notifications</Label>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Receive notifications via email
                  </p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, emailNotifications: checked })
                  }
                />
              </div>

              <Separator />

              {/* SMS Notifications */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="sms-notifications">SMS Notifications</Label>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Receive notifications via text message
                  </p>
                </div>
                <Switch
                  id="sms-notifications"
                  checked={settings.smsNotifications}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, smsNotifications: checked })
                  }
                />
              </div>

              <Separator />

              {/* Filing Reminders */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="filing-reminders">Filing Reminders</Label>
                  <p className="text-sm text-muted-foreground">
                    Get reminded about upcoming filing deadlines
                  </p>
                </div>
                <Switch
                  id="filing-reminders"
                  checked={settings.filingReminders}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, filingReminders: checked })
                  }
                />
              </div>

              <Separator />

              {/* Expiration Alerts */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="expiration-alerts">Expiration Alerts</Label>
                  <p className="text-sm text-muted-foreground">
                    Be notified when permits are about to expire
                  </p>
                </div>
                <Switch
                  id="expiration-alerts"
                  checked={settings.expirationAlerts}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, expirationAlerts: checked })
                  }
                />
              </div>

              <Separator />

              {/* Weekly Reports */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="weekly-reports">Weekly Reports</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive weekly compliance summary reports
                  </p>
                </div>
                <Switch
                  id="weekly-reports"
                  checked={settings.weeklyReports}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, weeklyReports: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-4">
          <Card className="shadow-lg">
            <CardHeader className="border-b bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>
                    Manage your account security and authentication
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Change Password */}
              <div className="space-y-2">
                <Label>Change Password</Label>
                <p className="text-sm text-muted-foreground mb-3">
                  We&apos;ll send a password reset link to your email
                </p>
                <Button variant="outline" onClick={handleChangePassword}>
                  <Lock className="h-4 w-4 mr-2" />
                  Send Reset Link
                </Button>
              </div>

              <Separator />

              {/* Session Info */}
              <div className="space-y-2">
                <Label>Current Session</Label>
                <p className="text-sm text-muted-foreground">
                  Signed in as <strong>{user?.email}</strong>
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences" className="space-y-4">
          <Card className="shadow-lg">
            <CardHeader className="border-b bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg">
                  <SettingsIcon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle>App Preferences</CardTitle>
                  <CardDescription>
                    Customize your app experience
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="text-center py-8 text-muted-foreground">
                <SettingsIcon className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                <p>Additional preferences coming soon...</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex justify-end gap-3 pt-4">
        <Button variant="outline" onClick={() => setSettings(DEFAULT_SETTINGS)}>
          Reset to Defaults
        </Button>
        <Button
          onClick={handleSaveSettings}
          disabled={loading}
          className="shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
        >
          <Save className="mr-2 h-4 w-4" />
          {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
