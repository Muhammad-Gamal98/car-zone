import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { CarForm } from "../components/CarForm";
import { useCreateCar } from "../hooks/useCars";

export function AddCarPage() {
  const navigate = useNavigate();
  const createCar = useCreateCar();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Link
          to="/browse"
          className="mb-6 inline-flex items-center gap-2 text-gray-600 transition-colors hover:text-black"
        >
          <ArrowLeft size={18} />
          Back to Browse
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl text-black">Add Car</h1>
          <p className="mt-2 text-gray-600">
            Create a new showroom listing for the cars catalog.
          </p>
        </div>

        <CarForm
          mode="create"
          isSubmitting={createCar.isPending}
          onSubmit={async (payload) => {
            try {
              await createCar.mutateAsync(payload);
              toast("Car created successfully", {
                description: "The new listing is now available in the catalog.",
              });
              navigate("/browse");
            } catch (error) {
              toast("Unable to create car", {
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
