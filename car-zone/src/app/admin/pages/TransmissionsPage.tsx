import { useState } from "react";
import { DataTable, type Column } from "../components/DataTable";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import {
  useAdminTransmissions,
  useCreateTransmission,
  useDeleteTransmission,
  useUpdateTransmission,
} from "../hooks/useAdminTransmissions";
import { TransmissionForm } from "../components/TransmissionForm";
import { DeleteConfirmDialog } from "../components/DeleteConfirmDialog";
import { Button } from "../../components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

export function TransmissionsPage() {
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTransmission, setEditingTransmission] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useAdminTransmissions();
  const updateMutation = useUpdateTransmission();
  const createMutation = useCreateTransmission();
  const deleteMutation = useDeleteTransmission();
  const transmissions = data || [];

  const handleCreate = (formData: { name: string }) => {
    createMutation.mutate(formData, {
      onSuccess: () => setDialogOpen(false),
    });
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate(deleteId, {
      onSuccess: () => setDeleteId(null),
    });
  };

  const handleEdit = (transmission: any) => {
    setEditingTransmission(transmission);
  };

  const columns: Column<any>[] = [
    { key: "name", header: "Transmission Name" },
    {
      key: "actions",
      header: "Actions",
      render: (transmission) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(transmission)}
          >
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteId(transmission.id || transmission._id)}
          >
            <Trash2 className="h-3 w-3 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        title="Transmissions"
        columns={columns}
        data={transmissions}
        isLoading={isLoading}
        page={page}
        totalPages={1}
        onPageChange={setPage}
        addLabel="Add Transmission"
        onAdd={() => setDialogOpen(true)}
      />

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Transmission</DialogTitle>
          </DialogHeader>
          <TransmissionForm
            onSubmit={(data) => handleCreate({ name: data.name ?? "" })}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingTransmission}
        onOpenChange={(o) => !o && setEditingTransmission(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Transmission</DialogTitle>
          </DialogHeader>
          {editingTransmission && (
            <TransmissionForm
              defaultValues={{ name: editingTransmission.name }}
              onSubmit={(data) => {
                updateMutation.mutate(
                  {
                    id: editingTransmission.id || editingTransmission._id,
                    data: { name: data.name ?? "" },
                  },
                  {
                    onSuccess: () => setEditingTransmission(null),
                  },
                );
              }}
              isLoading={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        title="Delete Transmission"
        description="Are you sure you want to delete this transmission? This action cannot be undone."
      />
    </>
  );
}

export default TransmissionsPage;
