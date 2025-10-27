/**
 * Delete dialog hook
 * Provides reusable state management for delete confirmation dialogs
 */

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

interface UseDeleteDialogOptions {
  table: string;
  onSuccess?: () => void | Promise<void>;
  onError?: (error: any) => void;
  successMessage?: string;
  errorMessage?: string;
}

interface UseDeleteDialogResult {
  isOpen: boolean;
  isDeleting: boolean;
  itemToDelete: string | null;
  openDialog: (id: string) => void;
  closeDialog: () => void;
  confirmDelete: () => Promise<void>;
}

/**
 * Hook for managing delete confirmation dialogs
 *
 * @param options - Configuration options
 * @returns Dialog state and handlers
 *
 * @example
 * ```tsx
 * const deleteDialog = useDeleteDialog({
 *   table: 'trucks',
 *   onSuccess: () => refetchTrucks(),
 *   successMessage: 'Truck deleted successfully',
 * });
 *
 * // In JSX:
 * <Button onClick={() => deleteDialog.openDialog(truck.id)}>Delete</Button>
 *
 * <Dialog open={deleteDialog.isOpen} onOpenChange={deleteDialog.closeDialog}>
 *   <DialogFooter>
 *     <Button onClick={deleteDialog.confirmDelete} disabled={deleteDialog.isDeleting}>
 *       {deleteDialog.isDeleting ? 'Deleting...' : 'Delete'}
 *     </Button>
 *   </DialogFooter>
 * </Dialog>
 * ```
 */
export function useDeleteDialog(options: UseDeleteDialogOptions): UseDeleteDialogResult {
  const { toast } = useToast();

  const {
    table,
    onSuccess,
    onError,
    successMessage = "Item deleted successfully",
    errorMessage = "Failed to delete item",
  } = options;

  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const openDialog = (id: string) => {
    setItemToDelete(id);
    setIsOpen(true);
  };

  const closeDialog = () => {
    if (!isDeleting) {
      setIsOpen(false);
      setItemToDelete(null);
    }
  };

  const confirmDelete = async () => {
    if (!itemToDelete || isDeleting) return;

    try {
      setIsDeleting(true);

      const { error } = await supabase
        .from(table)
        .delete()
        .eq("id", itemToDelete);

      if (error) throw error;

      toast({
        title: "Success",
        description: successMessage,
      });

      closeDialog();

      // Call success callback
      if (onSuccess) {
        await onSuccess();
      }
    } catch (err: any) {
      console.error(`Failed to delete from ${table}:`, err);

      if (onError) {
        onError(err);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: err.message || errorMessage,
        });
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    isOpen,
    isDeleting,
    itemToDelete,
    openDialog,
    closeDialog,
    confirmDelete,
  };
}
