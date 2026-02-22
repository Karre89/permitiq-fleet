/**
 * Generic Supabase query hook
 * Provides a reusable pattern for fetching data from Supabase
 */

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

type FilterFunction<T> = (query: any, filter: any) => any;

interface UseSupabaseQueryOptions<T, F = string> {
  table: string;
  select?: string;
  orderBy?: { column: string; ascending?: boolean };
  filter?: F;
  filterFunction?: FilterFunction<T>;
  enabled?: boolean;
  onError?: (error: any) => void;
}

interface UseSupabaseQueryResult<T> {
  data: T[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for querying Supabase tables with common patterns
 *
 * @param options - Query configuration
 * @returns Query result with data, loading state, and refetch function
 *
 * @example
 * ```tsx
 * const { data: trucks, loading, refetch } = useSupabaseQuery({
 *   table: 'trucks',
 *   orderBy: { column: 'created_at', ascending: false },
 *   filter: 'active',
 *   filterFunction: (query, filter) =>
 *     filter === 'all' ? query : query.eq('status', filter)
 * });
 * ```
 */
export function useSupabaseQuery<T = any, F = string>(
  options: UseSupabaseQueryOptions<T, F>
): UseSupabaseQueryResult<T> {
  const { user } = useAuth();
  const { toast } = useToast();

  const {
    table,
    select = "*",
    orderBy,
    filter,
    filterFunction,
    enabled = true,
    onError,
  } = options;

  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!user?.company_id || !enabled) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from(table)
        .select(select)
        .eq("company_id", user.company_id);

      // Apply custom filter function
      if (filterFunction && filter !== undefined) {
        query = filterFunction(query, filter);
      }

      // Apply ordering
      if (orderBy) {
        query = query.order(orderBy.column, { ascending: orderBy.ascending ?? false });
      }

      const { data: result, error: queryError } = await query;

      if (queryError) throw queryError;

      setData((result as T[]) || []);
    } catch (err: any) {
      console.error(`Failed to load ${table}:`, err);
      setError(err);

      if (onError) {
        onError(err);
      } else {
        toast({
          variant: "destructive",
          title: `Error loading ${table}`,
          description: err.message || "Failed to load data. Please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [table, select, orderBy, filter, filterFunction, user?.company_id, enabled, toast, onError]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
