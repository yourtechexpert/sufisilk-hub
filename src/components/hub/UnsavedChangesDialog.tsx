import { useBlocker } from "@tanstack/react-router";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function UnsavedChangesDialog({ dirty, description = "Your file preview and column choices will be lost. Nothing has been saved to the database." }: { dirty: boolean; description?: string }) {
  const blocker = useBlocker({
    shouldBlockFn: () => dirty,
    enableBeforeUnload: dirty,
    withResolver: true,
  });
  return (
    <AlertDialog open={blocker.status === "blocked"} onOpenChange={(open) => {
      if (!open && blocker.status === "blocked") blocker.reset();
    }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Discard unsaved work?</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => { if (blocker.status === "blocked") blocker.reset(); }}>Keep working</AlertDialogCancel>
          <Button variant="destructive" onClick={() => { if (blocker.status === "blocked") blocker.proceed(); }}>Discard and leave</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}