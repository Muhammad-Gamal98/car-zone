import { useState } from "react";
import { useAdminUsedCars, useCreateUsedCar, useUpdateUsedCar, useDeleteUsedCar, useToggleUsedCarEnabled } from "../hooks/useAdminUsedCars";
import { DataTable, type Column } from "../components/DataTable";
import { UsedCarForm } from "../components/UsedCarForm";
import { DeleteConfirmDialog } from "../components/DeleteConfirmDialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Switch } from "../../components/ui/switch";
import { Pencil, Trash2 } from "lucide-react";

export function UsedCarsPage() {
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useAdminUsedCars({ page, limit: 10 });
  const createMutation = useCreateUsedCar();
  const updateMutation = useUpdateUsedCar();
  const deleteMutation = useDeleteUsedCar();
  const toggleMutation = useToggleUsedCarEnabled();

  const cars = data?.data || [];
  const totalPages = data?.meta?.totalPages || 1;

  const handleCreate = (formData: any) => {
    createMutation.mutate(formData, {
      onSuccess: () => setDialogOpen(false),
    });
  };

  const handleUpdate = (formData: any) => {
    if (!editingCar) return;
    updateMutation.mutate(
      { id: editingCar._id, data: formData },
      { onSuccess: () => setEditingCar(null) }
    );
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate(deleteId, {
      onSuccess: () => setDeleteId(null),
    });
  };

  const conditionColors: Record<string, string> = {
    Excellent: "bg-green-100 text-green-800",
    Good: "bg-blue-100 text-blue-800",
    Fair: "bg-yellow-100 text-yellow-800",
  };

  const columns: Column<any>[] = [
    {
      key: "image",
      header: "Image",
      render: (car) => (
        <img src={car.image} alt={car.model} className="h-10 w-14 object-cover rounded" />
      ),
    },
    { key: "brand", header: "Brand" },
    { key: "model", header: "Model" },
    { key: "year", header: "Year" },
    {
      key: "price",
      header: "Price",
      render: (car) => `$${car.price?.toLocaleString()}`,
    },
    {
      key: "condition",
      header: "Condition",
      render: (car) => (
        <Badge className={conditionColors[car.condition] || ""}>
          {car.condition}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (car) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={car.isEnabled !== false}
            onCheckedChange={(checked) =>
              toggleMutation.mutate({ id: car._id, isEnabled: checked })
            }
          />
          <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setEditingCar(car); }}>
            <Pencil className="h-3 w-3" />
          </Button>
          <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setDeleteId(car._id); }}>
            <Trash2 className="h-3 w-3 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        title="Used Cars"
        columns={columns}
        data={cars}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setDialogOpen(true)}
        addLabel="Add Used Car"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Used Car</DialogTitle>
          </DialogHeader>
          <UsedCarForm onSubmit={handleCreate} isLoading={createMutation.isPending} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingCar} onOpenChange={(o) => !o && setEditingCar(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Used Car</DialogTitle>
          </DialogHeader>
          {editingCar && (
            <UsedCarForm
              defaultValues={{
                brand: editingCar.brand,
                model: editingCar.model,
                year: editingCar.year,
                price: editingCar.price,
                mileage: editingCar.mileage,
                bodyType: editingCar.bodyType,
                fuelType: editingCar.fuelType,
                transmission: editingCar.transmission,
                mpg: editingCar.mpg,
                engine: editingCar.engine,
                seating: editingCar.seating,
                mainImage: editingCar.image || "",
                images: [
                  ...(editingCar.image ? [editingCar.image] : []),
                  ...(editingCar.images || []),
                ],
                condition: editingCar.condition,
                features: editingCar.features?.join(", ") || "",
                description: editingCar.description,
                previousOwners: editingCar.previousOwners,
                serviceHistory: editingCar.serviceHistory,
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
        title="Delete Used Car"
        description="Are you sure you want to delete this used car? This action cannot be undone."
      />
    </>
  );
}
