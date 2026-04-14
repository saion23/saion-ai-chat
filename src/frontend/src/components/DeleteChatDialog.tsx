import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";

interface DeleteChatDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting?: boolean;
}

export function DeleteChatDialog({
  open,
  onConfirm,
  onCancel,
  isDeleting,
}: DeleteChatDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <AlertDialogContent
        className="bg-card border-border max-w-sm"
        data-ocid="delete-chat-dialog"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-foreground">
            Delete this chat?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground">
            This cannot be undone. All messages in this conversation will be
            permanently removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            onClick={onCancel}
            className="border-border bg-transparent hover:bg-muted text-foreground"
            data-ocid="delete-chat-cancel"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            data-ocid="delete-chat-confirm"
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
