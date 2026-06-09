import { useState } from "react";
import { DataTable, type Column } from "../components/DataTable";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import {
  useAdminFuelTypes,
  useCreateFuelType,
  useDeleteFuelType,
  useUpdateFuelType,
} from "../hooks/useAdminFuelTypes";
import { FuelTypeForm } from "../components/FuelTypeForm";
import { DeleteConfirmDialog } from "../components/DeleteConfirmDialog";
import { Button } from "../../components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

export function FuelTypesPage() {
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFuelType, setEditingFuelType] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useAdminFuelTypes();
  const updateMutation = useUpdateFuelType();
  const createMutation = useCreateFuelType();
  const deleteMutation = useDeleteFuelType();
  const fuelTypes = data || [];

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

  const handleEdit = (fuelType: any) => {
    setEditingFuelType(fuelType);
  };

  const columns: Column<any>[] = [
    { key: "name", header: "Fuel Type Name" },
    {
      key: "actions",
      header: "Actions",
      render: (fuelType) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(fuelType)}
          >
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteId(fuelType.id || fuelType._id)}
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
        title="Fuel Types"
        columns={columns}
        data={fuelTypes}
        isLoading={isLoading}
        page={page}
        totalPages={1}
        onPageChange={setPage}
        addLabel="Add Fuel Type"
        onAdd={() => setDialogOpen(true)}
      />

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Fuel Type</DialogTitle>
          </DialogHeader>
          <FuelTypeForm
            onSubmit={(data) => handleCreate({ name: data.name ?? "" })}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingFuelType}
        onOpenChange={(o) => !o && setEditingFuelType(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Fuel Type</DialogTitle>
          </DialogHeader>
          {editingFuelType && (
            <FuelTypeForm
              defaultValues={{ name: editingFuelType.name }}
              onSubmit={(data) => {
                updateMutation.mutate(
                  {
                    id: editingFuelType.id || editingFuelType._id,
                    data: { name: data.name ?? "" },
                  },
                  {
                    onSuccess: () => setEditingFuelType(null),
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
        title="Delete Fuel Type"
        description="Are you sure you want to delete this fuel type? This action cannot be undone."
      />
    </>
  );
}

export default FuelTypesPage;
