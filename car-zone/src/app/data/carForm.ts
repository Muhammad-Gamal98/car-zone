export interface CarOption {
  id: string;
  name: string;
}

export interface CarRecord {
  id?: string;
  brand: CarOption;
  model: string;
  year: number;
  price: number;
  bodyType: CarOption;
  fuelType: CarOption;
  transmission: CarOption;
  mileage: string;
  engine: string;
  seating: number;
  image: string;
  images?: string[];
  features?: string[];
  description: string;
}

export interface CarFormValues {
  brand: string;
  model: string;
  year: string;
  price: string;
  bodyType: string;
  fuelType: string;
  transmission: string;
  mileage: string;
  engine: string;
  seating: string;
  image: string;
  images: string;
  features: string;
  description: string;
}

export interface CarMutationPayload {
  brand: string;
  model: string;
  year: number;
  price: number;
  bodyType: string;
  fuelType: string;
  transmission: string;
  mileage: string;
  engine: string;
  seating: number;
  image: string;
  images: string[];
  features: string[];
  description: string;
}

export type CarFormErrors = Partial<Record<keyof CarFormValues, string>>;

export function createEmptyCarFormValues(): CarFormValues {
  return {
    brand: "",
    model: "",
    year: "",
    price: "",
    bodyType: "",
    fuelType: "",
    transmission: "",
    mileage: "",
    engine: "",
    seating: "",
    image: "",
    images: "",
    features: "",
    description: "",
  };
}

export function parseListInput(value: string): string[] {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function createCarFormValuesFromCar(car: CarRecord): CarFormValues {
  return {
    brand: car.brand.id ?? "",
    model: car.model ?? "",
    year: String(car.year ?? ""),
    price: String(car.price ?? ""),
    bodyType: car.bodyType.id ?? "",
    fuelType: car.fuelType.id ?? "",
    transmission: car.transmission.id ?? "",
    mileage: car.mileage ?? "",
    engine: car.engine ?? "",
    seating: String(car.seating ?? ""),
    image: car.image ?? "",
    images: (car.images ?? []).join("\n"),
    features: (car.features ?? []).join("\n"),
    description: car.description ?? "",
  };
}

export function validateCarFormValues(values: CarFormValues): CarFormErrors {
  const errors: CarFormErrors = {};

  if (!values.brand) errors.brand = "Brand is required.";
  if (!values.model.trim()) errors.model = "Model is required.";
  if (!values.year.trim()) {
    errors.year = "Year is required.";
  } else if (Number.isNaN(Number(values.year)) || Number(values.year) < 1900) {
    errors.year = "Year must be 1900 or later.";
  }

  if (!values.price.trim()) {
    errors.price = "Price is required.";
  } else if (Number.isNaN(Number(values.price)) || Number(values.price) <= 0) {
    errors.price = "Price must be a positive number.";
  }

  if (!values.bodyType) errors.bodyType = "Body type is required.";
  if (!values.fuelType) errors.fuelType = "Fuel type is required.";
  if (!values.transmission) errors.transmission = "Transmission is required.";
  if (!values.mileage.trim()) errors.mileage = "Mileage is required.";
  if (!values.engine.trim()) errors.engine = "Engine is required.";

  if (!values.seating.trim()) {
    errors.seating = "Seating is required.";
  } else if (Number.isNaN(Number(values.seating)) || Number(values.seating) < 1) {
    errors.seating = "Seating must be at least 1.";
  }

  if (!values.image.trim()) errors.image = "Main image URL is required.";
  if (!values.description.trim()) {
    errors.description = "Description is required.";
  }

  return errors;
}

export function serializeCarFormValues(
  values: CarFormValues,
): CarMutationPayload {
  return {
    brand: values.brand,
    model: values.model.trim(),
    year: Number(values.year),
    price: Number(values.price),
    bodyType: values.bodyType,
    fuelType: values.fuelType,
    transmission: values.transmission,
    mileage: values.mileage.trim(),
    engine: values.engine.trim(),
    seating: Number(values.seating),
    image: values.image.trim(),
    images: parseListInput(values.images),
    features: parseListInput(values.features),
    description: values.description.trim(),
  };
}
