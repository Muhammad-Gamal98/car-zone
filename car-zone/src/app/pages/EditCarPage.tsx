import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { CarForm } from "../components/CarForm";
import { Spinner } from "../components/Spinner";
import { useCarDetails, useUpdateCar } from "../hooks/useCars";
import type { CarRecord } from "../data/carForm";

export function EditCarPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: car, isLoading, isError } = useCarDetails(id);
  const updateCar = useUpdateCar(id || "");

  if (!id) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-6">
        <div className="text-center">
          <h1 className="text-3xl text-black">Car not found</h1>
          <p className="mt-3 text-gray-600">
            A valid car ID is required to edit this listing.
          </p>
          <Link
            to="/browse"
            className="mt-6 inline-flex rounded-lg bg-black px-5 py-3 text-white transition-colors hover:bg-gray-800"
          >
            Back to Browse
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Spinner />
      </div>
    );
  }

  if (isError || !car) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-6">
        <div className="text-center">
          <h1 className="text-3xl text-black">Car not found</h1>
          <p className="mt-3 text-gray-600">
            We couldn&apos;t load this car for editing.
          </p>
          <Link
            to="/browse"
            className="mt-6 inline-flex rounded-lg bg-black px-5 py-3 text-white transition-colors hover:bg-gray-800"
          >
            Back to Browse
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Link
          to={`/car/${id}`}
          className="mb-6 inline-flex items-center gap-2 text-gray-600 transition-colors hover:text-black"
        >
          <ArrowLeft size={18} />
          Back to Car Details
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl text-black">Edit Car</h1>
          <p className="mt-2 text-gray-600">
            Update pricing, specs, media, and feature highlights.
          </p>
        </div>

        <CarForm
          mode="edit"
          initialCar={car as CarRecord}
          isSubmitting={updateCar.isPending}
          onSubmit={async (payload) => {
            try {
              await updateCar.mutateAsync(payload);
              toast("Car updated successfully", {
                description: "Your listing changes have been saved.",
              });
              navigate(`/car/${id}`);
            } catch (error) {
              toast("Unable to update car", {
                description:
                  error instanceof Error
                    ? error.message
                    : "Please review the form and try again.",
              });
            }
          }}
        />
      </div>
    </div>
  );
}
