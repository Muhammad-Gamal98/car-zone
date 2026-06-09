import { useState } from "react";
import { DataTable, type Column } from "../components/DataTable";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import {
  useAdminBrands,
  useCreateBrand,
  useDeleteBrand,
  useUpdateBrand,
} from "../hooks/useAdminBrands";
import { BrandForm } from "../components/BrandForm";
import { DeleteConfirmDialog } from "../components/DeleteConfirmDialog";
import { Button } from "../../components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

export function BrandsPage() {
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useAdminBrands();
  const updateMutation = useUpdateBrand();
  const createMutation = useCreateBrand();
  const deleteMutation = useDeleteBrand();
  const brands = data || [];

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

  const handleEdit = (brand: any) => {
    setEditingBrand(brand);
  };

  const columns: Column<any>[] = [
    { key: "name", header: "Brand Name" },
    {
      key: "actions",
      header: "Actions",
      render: (brand) => (
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => handleEdit(brand)}>
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteId(brand.id || brand._id)}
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
        title="Brands"
        columns={columns}
        data={brands}
        isLoading={isLoading}
        page={page}
        totalPages={1}
        onPageChange={setPage}
        addLabel="Add Brand"
        onAdd={() => setDialogOpen(true)}
      />

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Brand</DialogTitle>
          </DialogHeader>
          <BrandForm
            onSubmit={(data) => handleCreate({ name: data.name ?? "" })}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingBrand}
        onOpenChange={(o) => !o && setEditingBrand(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Brand</DialogTitle>
          </DialogHeader>
          {editingBrand && (
            <BrandForm
              defaultValues={{ name: editingBrand.name }}
              onSubmit={(data) => {
                updateMutation.mutate(
                  {
                    id: editingBrand.id || editingBrand._id,
                    data: { name: data.name ?? "" },
                  },
                  {
                    onSuccess: () => setEditingBrand(null),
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
        title="Delete Brand"
        description="Are you sure you want to delete this brand? This action cannot be undone."
      />
    </>
  );
}

export default BrandsPage;
