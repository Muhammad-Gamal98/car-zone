import { useForm } from "react-hook-form";
import { Button } from "../../components/ui/button";

interface TransmissionFormProps {
  defaultValues?: { name?: string };
  onSubmit: (data: { name?: string }) => void;
  isLoading?: boolean;
}

export function TransmissionForm({
  defaultValues,
  onSubmit,
  isLoading,
}: TransmissionFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ name?: string }>({
    defaultValues: defaultValues || { name: "" },
  });

  const handleFormSubmit = (data: { name?: string }) => {
    onSubmit({ name: data.name ?? "" });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div>
        <label className="block mb-1 font-medium">Transmission Name</label>
        <input
          {...register("name", { required: "Transmission name is required" })}
          className="input input-bordered w-full"
          disabled={isLoading}
        />
        {errors.name && (
          <p className="text-red-500 text-sm mt-1">
            {errors.name.message as string}
          </p>
        )}
      </div>
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Saving..." : "Save"}
      </Button>
    </form>
  );
}
