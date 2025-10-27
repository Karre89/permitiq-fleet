import { supabase } from "./supabase";

export interface DashboardStats {
  total_filings: number;
  expiring_soon: number;
  expired: number;
  total_trucks: number;
  unread_alerts: number;
  green?: number;
  yellow?: number;
  red?: number;
  unknown?: number;
}

export interface ActivityEvent {
  id: string;
  type: "filing" | "truck" | "upload" | "alert" | "system";
  message: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

/**
 * Fetch comprehensive dashboard status
 */
export async function getDashboardStatus(companyId: string): Promise<{
  stats: DashboardStats;
  upcomingFilings: any[];
  recentActivity: ActivityEvent[];
}> {
  try {
    // Parallel fetch for performance
    const [filingsResult, trucksResult, alertsResult, activityResult] = await Promise.all([
      // Filings stats
      supabase
        .from("filings")
        .select("*")
        .eq("company_id", companyId),

      // Trucks count
      supabase
        .from("trucks")
        .select("*", { count: "exact", head: true })
        .eq("company_id", companyId),

      // Alerts count
      supabase
        .from("alerts")
        .select("*", { count: "exact", head: true })
        .eq("company_id", companyId)
        .eq("is_read", false),

      // Recent activity (mock for now, could come from activity_log table)
      Promise.resolve({ data: generateMockActivity() }),
    ]);

    const filings = filingsResult.data || [];

    // Calculate filing stats
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const expiringSoon = filings.filter(f => {
      const expDate = new Date(f.expiration_date);
      return expDate > now && expDate <= thirtyDaysFromNow;
    });

    const expired = filings.filter(f => {
      const expDate = new Date(f.expiration_date);
      return expDate < now;
    });

    const stats: DashboardStats = {
      total_filings: filings.length,
      expiring_soon: expiringSoon.length,
      expired: expired.length,
      total_trucks: trucksResult.count || 0,
      unread_alerts: alertsResult.count || 0,
      green: filings.filter(f => f.status === "filed").length,
      yellow: expiringSoon.length,
      red: expired.length,
      unknown: filings.filter(f => f.status === "pending").length,
    };

    // Get upcoming filings (next 30 days, sorted by date)
    const upcomingFilings = [...expiringSoon, ...expired]
      .sort((a, b) => new Date(a.expiration_date).getTime() - new Date(b.expiration_date).getTime())
      .slice(0, 10);

    return {
      stats,
      upcomingFilings,
      recentActivity: activityResult.data || [],
    };
  } catch (error) {
    console.error("Dashboard API error:", error);
    throw error;
  }
}

/**
 * Generate mock activity events
 * TODO: Replace with real activity_log table
 */
function generateMockActivity(): ActivityEvent[] {
  const events: ActivityEvent[] = [];
  const now = new Date();

  // Recent filing
  events.push({
    id: "1",
    type: "filing",
    message: "IFTA Filing submitted for Q3 2024",
    timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  });

  // Truck added
  events.push({
    id: "2",
    type: "truck",
    message: "Truck #FL-2891 added to fleet",
    timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  });

  // Document upload
  events.push({
    id: "3",
    type: "upload",
    message: "DOT inspection report uploaded",
    timestamp: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  });

  // Alert triggered
  events.push({
    id: "4",
    type: "alert",
    message: "UCR renewal due in 14 days",
    timestamp: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  });

  return events;
}

/**
 * Calculate days until a date
 */
export function getDaysUntil(dateStr: string): number {
  const now = new Date();
  const target = new Date(dateStr);
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

/**
 * Format relative time (e.g., "2 days ago")
 */
export function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const past = new Date(dateStr);
  const diffMs = now.getTime() - past.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return `${Math.floor(diffDays / 30)} months ago`;
}
