import { useState } from "react";
import { useAdminSpareParts, useCreateSparePart, useUpdateSparePart, useDeleteSparePart, useToggleSparePartEnabled } from "../hooks/useAdminSpareParts";
import { DataTable, type Column } from "../components/DataTable";
import { SparePartForm } from "../components/SparePartForm";
import { DeleteConfirmDialog } from "../components/DeleteConfirmDialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Switch } from "../../components/ui/switch";
import { Pencil, Trash2 } from "lucide-react";

export function SparePartsPage() {
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPart, setEditingPart] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useAdminSpareParts({ page, limit: 10 });
  const createMutation = useCreateSparePart();
  const updateMutation = useUpdateSparePart();
  const deleteMutation = useDeleteSparePart();
  const toggleMutation = useToggleSparePartEnabled();

  const parts = data?.data || [];
  const totalPages = data?.meta?.totalPages || 1;

  const handleCreate = (formData: any) => {
    createMutation.mutate(formData, {
      onSuccess: () => setDialogOpen(false),
    });
  };

  const handleUpdate = (formData: any) => {
    if (!editingPart) return;
    updateMutation.mutate(
      { id: editingPart._id, data: formData },
      { onSuccess: () => setEditingPart(null) }
    );
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate(deleteId, {
      onSuccess: () => setDeleteId(null),
    });
  };

  const columns: Column<any>[] = [
    {
      key: "image",
      header: "Image",
      render: (part) => (
        <img src={part.image} alt={part.name} className="h-10 w-10 object-cover rounded" />
      ),
    },
    { key: "name", header: "Name" },
    { key: "category", header: "Category" },
    { key: "brand", header: "Brand" },
    {
      key: "price",
      header: "Price",
      render: (part) => `$${part.price?.toLocaleString()}`,
    },
    {
      key: "inStock",
      header: "Stock",
      render: (part) => (
        <Badge className={part.inStock ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
          {part.inStock ? "In Stock" : "Out of Stock"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (part) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={part.isEnabled !== false}
            onCheckedChange={(checked) =>
              toggleMutation.mutate({ id: part._id, isEnabled: checked })
            }
          />
          <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setEditingPart(part); }}>
            <Pencil className="h-3 w-3" />
          </Button>
          <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setDeleteId(part._id); }}>
            <Trash2 className="h-3 w-3 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        title="Spare Parts"
        columns={columns}
        data={parts}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setDialogOpen(true)}
        addLabel="Add Spare Part"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Spare Part</DialogTitle>
          </DialogHeader>
          <SparePartForm onSubmit={handleCreate} isLoading={createMutation.isPending} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingPart} onOpenChange={(o) => !o && setEditingPart(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Spare Part</DialogTitle>
          </DialogHeader>
          {editingPart && (
            <SparePartForm
              defaultValues={{
                name: editingPart.name,
                category: editingPart.category,
                brand: editingPart.brand,
                price: editingPart.price,
                mainImage: editingPart.image || "",
                images: editingPart.image ? [editingPart.image] : [],
                description: editingPart.description,
                compatibility: editingPart.compatibility?.join(", ") || "",
                inStock: editingPart.inStock,
                partNumber: editingPart.partNumber,
                warranty: editingPart.warranty,
                condition: editingPart.condition,
              }}
              onSubmit={handleUpdate}
              isLoading={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        title="Delete Spare Part"
        description="Are you sure you want to delete this spare part? This action cannot be undone."
      />
    </>
  );
}
