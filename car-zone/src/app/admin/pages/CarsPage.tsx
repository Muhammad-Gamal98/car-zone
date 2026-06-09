import { useState } from "react";
import {
  useAdminCars,
  useCreateCar,
  useUpdateCar,
  useDeleteCar,
  useToggleCarEnabled,
} from "../hooks/useAdminCars";
import { DataTable, type Column } from "../components/DataTable";
import { CarForm } from "../components/CarForm";
import { DeleteConfirmDialog } from "../components/DeleteConfirmDialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { Switch } from "../../components/ui/switch";
import { Pencil, Trash2 } from "lucide-react";

export function CarsPage() {
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useAdminCars({ page, limit: 50 });
  const createMutation = useCreateCar();
  const updateMutation = useUpdateCar();
  const deleteMutation = useDeleteCar();
  const toggleMutation = useToggleCarEnabled();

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
      { onSuccess: () => setEditingCar(null) },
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
      render: (car) => (
        <img
          src={car.image}
          alt={car.model}
          className="h-10 w-14 object-cover rounded"
        />
      ),
    },
    {
      key: "brand",
      header: "Brand",
      render: (car) => car.brand?.name || car.brand || "—",
    },
    { key: "model", header: "Model" },
    { key: "year", header: "Year" },
    {
      key: "price",
      header: "Price",
      render: (car) => `$${car.price?.toLocaleString()}`,
    },
    {
      key: "actions",
      header: "Actions",
      render: (car) => {
        return (
          <div className="flex items-center gap-2">
            <Switch
              checked={car.isEnabled !== false}
              onCheckedChange={(checked) =>
                toggleMutation.mutate({ id: car._id, isEnabled: checked })
              }
            />
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setEditingCar(car);
              }}
            >
              <Pencil className="h-3 w-3" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteId(car._id);
              }}
            >
              <Trash2 className="h-3 w-3 text-red-500" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <DataTable
        title="New Cars"
        columns={columns}
        data={cars}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAdd={() => setDialogOpen(true)}
        addLabel="Add Car"
      />

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Car</DialogTitle>
          </DialogHeader>
          <CarForm
            onSubmit={handleCreate}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingCar}
        onOpenChange={(o) => !o && setEditingCar(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Car</DialogTitle>
          </DialogHeader>
          {editingCar && (
            <CarForm
              key={editingCar._id}
              defaultValues={{
                brand:
                  editingCar.brand?.id ||
                  editingCar.brand?._id ||
                  editingCar.brand,
                model: editingCar.model,
                year: editingCar.year,
                price: editingCar.price,
                bodyType:
                  editingCar.bodyType?.id ||
                  editingCar.bodyType?._id ||
                  editingCar.bodyType,
                fuelType:
                  editingCar.fuelType?.id ||
                  editingCar.fuelType?._id ||
                  editingCar.fuelType,
                transmission:
                  editingCar.transmission?.id ||
                  editingCar.transmission?._id ||
                  editingCar.transmission,
                mileage: editingCar.mileage,
                engine: editingCar.engine,
                seating: editingCar.seating,
                mainImage: editingCar.image || "",
                images: [
                  ...(editingCar.image ? [editingCar.image] : []),
                  ...(editingCar.images || []),
                ],
                features: editingCar.features?.join(", ") || "",
                description: editingCar.description,
                isFeatured: editingCar.isFeatured,
              }}
              onSubmit={handleUpdate}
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
        title="Delete Car"
        description="Are you sure you want to delete this car? This action cannot be undone."
      />
    </>
  );
}
