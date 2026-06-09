import { useState } from "react";
import { DataTable, type Column } from "../components/DataTable";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import {
  useAdminBodyTypes,
  useCreateBodyType,
  useDeleteBodyType,
  useUpdateBodyType,
} from "../hooks/useAdminBodyTypes";
import { BodyTypeForm } from "../components/BodyTypeForm";
import { DeleteConfirmDialog } from "../components/DeleteConfirmDialog";
import { Button } from "../../components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

export function BodyTypesPage() {
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBodyType, setEditingBodyType] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useAdminBodyTypes();
  const updateMutation = useUpdateBodyType();
  const createMutation = useCreateBodyType();
  const deleteMutation = useDeleteBodyType();
  const bodyTypes = data || [];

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

  const handleEdit = (bodyType: any) => {
    setEditingBodyType(bodyType);
  };

  const columns: Column<any>[] = [
    { key: "name", header: "Body Type Name" },
    {
      key: "actions",
      header: "Actions",
      render: (bodyType) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(bodyType)}
          >
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteId(bodyType.id || bodyType._id)}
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
        title="Body Types"
        columns={columns}
        data={bodyTypes}
        isLoading={isLoading}
        page={page}
        totalPages={1}
        onPageChange={setPage}
        addLabel="Add Body Type"
        onAdd={() => setDialogOpen(true)}
      />

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Body Type</DialogTitle>
          </DialogHeader>
          <BodyTypeForm
            onSubmit={(data) => handleCreate({ name: data.name ?? "" })}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingBodyType}
        onOpenChange={(o) => !o && setEditingBodyType(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Body Type</DialogTitle>
          </DialogHeader>
          {editingBodyType && (
            <BodyTypeForm
              defaultValues={{ name: editingBodyType.name }}
              onSubmit={(data) => {
                updateMutation.mutate(
                  {
                    id: editingBodyType.id || editingBodyType._id,
                    data: { name: data.name ?? "" },
                  },
                  {
                    onSuccess: () => setEditingBodyType(null),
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
        title="Delete Body Type"
        description="Are you sure you want to delete this body type? This action cannot be undone."
      />
    </>
  );
}

export default BodyTypesPage;
