/**
 * Filter state management hook
 * Provides reusable filter state with URL synchronization (optional)
 */

import { useState, useCallback, useMemo } from "react";

interface UseFiltersOptions<T> {
  initialFilter?: T;
  onFilterChange?: (filter: T) => void;
}

interface UseFiltersResult<T> {
  filter: T;
  setFilter: (filter: T) => void;
  clearFilter: () => void;
  isFiltered: boolean;
}

/**
 * Hook for managing filter state
 *
 * @param options - Configuration options
 * @returns Filter state and handlers
 *
 * @example
 * ```tsx
 * const { filter, setFilter, isFiltered } = useFilters({
 *   initialFilter: 'all',
 *   onFilterChange: (newFilter) => console.log('Filter changed:', newFilter)
 * });
 *
 * <Tabs value={filter} onValueChange={setFilter}>
 *   <TabsTrigger value="all">All</TabsTrigger>
 *   <TabsTrigger value="active">Active</TabsTrigger>
 * </Tabs>
 * ```
 */
export function useFilters<T = string>(
  options: UseFiltersOptions<T> = {}
): UseFiltersResult<T> {
  const { initialFilter, onFilterChange } = options;

  const [filter, setFilterState] = useState<T>(initialFilter as T);

  const setFilter = useCallback((newFilter: T) => {
    setFilterState(newFilter);
    if (onFilterChange) {
      onFilterChange(newFilter);
    }
  }, [onFilterChange]);

  const clearFilter = useCallback(() => {
    setFilter(initialFilter as T);
  }, [initialFilter, setFilter]);

  const isFiltered = useMemo(() => {
    return filter !== initialFilter;
  }, [filter, initialFilter]);

  return {
    filter,
    setFilter,
    clearFilter,
    isFiltered,
  };
}
