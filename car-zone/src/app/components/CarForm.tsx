import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Spinner } from "./Spinner";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  createCarFormValuesFromCar,
  createEmptyCarFormValues,
  serializeCarFormValues,
  validateCarFormValues,
} from "../data/carForm";
import type {
  CarFormErrors,
  CarFormValues,
  CarMutationPayload,
  CarRecord,
} from "../data/carForm";
import { useBodyTypes } from "../hooks/useBodyTypes";
import { useBrands } from "../hooks/useBrands";
import { useFuelTypes } from "../hooks/useFuelTypes";
import { useTransmissions } from "../hooks/useTransmissions";

interface CarFormProps {
  mode: "create" | "edit";
  initialCar?: CarRecord;
  isSubmitting?: boolean;
  onSubmit: (payload: CarMutationPayload) => Promise<void> | void;
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-2 text-sm text-red-600">{message}</p>;
}

export function CarForm({
  mode,
  initialCar,
  isSubmitting = false,
  onSubmit,
}: CarFormProps) {
  const { data: brands, isLoading: brandsLoading, isError: brandsError } =
    useBrands();
  const {
    data: bodyTypes,
    isLoading: bodyTypesLoading,
    isError: bodyTypesError,
  } = useBodyTypes();
  const {
    data: fuelTypes,
    isLoading: fuelTypesLoading,
    isError: fuelTypesError,
  } = useFuelTypes();
  const {
    data: transmissions,
    isLoading: transmissionsLoading,
    isError: transmissionsError,
  } = useTransmissions();

  const [values, setValues] = useState<CarFormValues>(() =>
    initialCar
      ? createCarFormValuesFromCar(initialCar)
      : createEmptyCarFormValues(),
  );
  const [errors, setErrors] = useState<CarFormErrors>({});
  const initializedCarIdRef = useRef<string | undefined>(initialCar?.id);

  useEffect(() => {
    if (initialCar && initialCar.id !== initializedCarIdRef.current) {
      setValues(createCarFormValuesFromCar(initialCar));
      setErrors({});
      initializedCarIdRef.current = initialCar.id;
    }
  }, [initialCar]);

  const isLoadingOptions =
    brandsLoading ||
    bodyTypesLoading ||
    fuelTypesLoading ||
    transmissionsLoading;

  const hasOptionError =
    brandsError || bodyTypesError || fuelTypesError || transmissionsError;

  const submitLabel = isSubmitting
    ? mode === "create"
      ? "Creating..."
      : "Saving..."
    : mode === "create"
      ? "Create Car"
      : "Save Changes";

  const handleChange =
    (field: keyof CarFormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const nextValue = event.target.value;

      setValues((current) => ({
        ...current,
        [field]: nextValue,
      }));

      if (errors[field]) {
        setErrors((current) => ({
          ...current,
          [field]: undefined,
        }));
      }
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateCarFormValues(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    await onSubmit(serializeCarFormValues(values));
  };

  if (isLoadingOptions) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-gray-200 bg-white">
        <Spinner />
      </div>
    );
  }

  if (hasOptionError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        Unable to load car form options right now.
      </div>
    );
  }

  return (
    <form
      className="space-y-8 rounded-2xl border border-gray-200 bg-white p-8 shadow-sm"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <Label htmlFor="brand">Brand</Label>
          <select
            id="brand"
            value={values.brand}
            onChange={handleChange("brand")}
            className="mt-2 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none transition focus:border-black"
          >
            <option value="">Select brand</option>
            {brands?.map((brand: { id: string; name: string }) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
          <FieldError message={errors.brand} />
        </div>

        <div>
          <Label htmlFor="model">Model</Label>
          <Input
            id="model"
            value={values.model}
            onChange={handleChange("model")}
            className="mt-2"
            placeholder="911 Carrera"
          />
          <FieldError message={errors.model} />
        </div>

        <div>
          <Label htmlFor="year">Year</Label>
          <Input
            id="year"
            type="number"
            value={values.year}
            onChange={handleChange("year")}
            className="mt-2"
            min="1900"
            placeholder="2024"
          />
          <FieldError message={errors.year} />
        </div>

        <div>
          <Label htmlFor="price">Price</Label>
          <Input
            id="price"
            type="number"
            value={values.price}
            onChange={handleChange("price")}
            className="mt-2"
            min="0"
            placeholder="115000"
          />
          <FieldError message={errors.price} />
        </div>

        <div>
          <Label htmlFor="bodyType">Body Type</Label>
          <select
            id="bodyType"
            value={values.bodyType}
            onChange={handleChange("bodyType")}
            className="mt-2 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none transition focus:border-black"
          >
            <option value="">Select body type</option>
            {bodyTypes?.map((bodyType: { id: string; name: string }) => (
              <option key={bodyType.id} value={bodyType.id}>
                {bodyType.name}
              </option>
            ))}
          </select>
          <FieldError message={errors.bodyType} />
        </div>

        <div>
          <Label htmlFor="fuelType">Fuel Type</Label>
          <select
            id="fuelType"
            value={values.fuelType}
            onChange={handleChange("fuelType")}
            className="mt-2 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none transition focus:border-black"
          >
            <option value="">Select fuel type</option>
            {fuelTypes?.map((fuelType: { id: string; name: string }) => (
              <option key={fuelType.id} value={fuelType.id}>
                {fuelType.name}
              </option>
            ))}
          </select>
          <FieldError message={errors.fuelType} />
        </div>

        <div>
          <Label htmlFor="transmission">Transmission</Label>
          <select
            id="transmission"
            value={values.transmission}
            onChange={handleChange("transmission")}
            className="mt-2 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none transition focus:border-black"
          >
            <option value="">Select transmission</option>
            {transmissions?.map(
              (transmission: { id: string; name: string }) => (
                <option key={transmission.id} value={transmission.id}>
                  {transmission.name}
                </option>
              ),
            )}
          </select>
          <FieldError message={errors.transmission} />
        </div>

        <div>
          <Label htmlFor="seating">Seating</Label>
          <Input
            id="seating"
            type="number"
            value={values.seating}
            onChange={handleChange("seating")}
            className="mt-2"
            min="1"
            placeholder="4"
          />
          <FieldError message={errors.seating} />
        </div>

        <div>
          <Label htmlFor="mileage">Mileage</Label>
          <Input
            id="mileage"
            value={values.mileage}
            onChange={handleChange("mileage")}
            className="mt-2"
            placeholder="18/24 MPG"
          />
          <FieldError message={errors.mileage} />
        </div>

        <div>
          <Label htmlFor="engine">Engine</Label>
          <Input
            id="engine"
            value={values.engine}
            onChange={handleChange("engine")}
            className="mt-2"
            placeholder="3.0L Twin-Turbo H6"
          />
          <FieldError message={errors.engine} />
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <Label htmlFor="image">Main Image URL</Label>
          <Input
            id="image"
            value={values.image}
            onChange={handleChange("image")}
            className="mt-2"
            placeholder="https://example.com/car.jpg"
          />
          <FieldError message={errors.image} />
        </div>

        <div>
          <Label htmlFor="images">Additional Images</Label>
          <Textarea
            id="images"
            value={values.images}
            onChange={handleChange("images")}
            className="mt-2 min-h-28"
            placeholder="One image URL per line"
          />
        </div>

        <div>
          <Label htmlFor="features">Features</Label>
          <Textarea
            id="features"
            value={values.features}
            onChange={handleChange("features")}
            className="mt-2 min-h-28"
            placeholder="One feature per line"
          />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={values.description}
            onChange={handleChange("description")}
            className="mt-2 min-h-36"
            placeholder="Describe the car..."
          />
          <FieldError message={errors.description} />
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          className="bg-black px-6 text-white hover:bg-gray-800"
          disabled={isSubmitting}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
