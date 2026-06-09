import { useForm, Controller } from "react-hook-form";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { MultiImageField } from "./MultiImageField";

export interface UsedCarFormData {
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  bodyType: string;
  fuelType: string;
  transmission: string;
  mpg: string;
  engine: string;
  seating: number;
  images: string[];
  mainImage: string;
  condition: string;
  features: string;
  description: string;
  previousOwners: number;
  serviceHistory: string;
}

interface UsedCarFormProps {
  defaultValues?: Partial<UsedCarFormData>;
  onSubmit: (data: any) => void;
  isLoading: boolean;
}

const conditions = ["Excellent", "Good", "Fair"];
const serviceHistoryOptions = ["Full", "Partial", "Unknown"];

export function UsedCarForm({ defaultValues, onSubmit, isLoading }: UsedCarFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<UsedCarFormData>({
    defaultValues: {
      brand: "",
      model: "",
      year: new Date().getFullYear(),
      price: 0,
      mileage: 0,
      bodyType: "",
      fuelType: "",
      transmission: "",
      mpg: "",
      engine: "",
      seating: 5,
      images: [],
      mainImage: "",
      condition: "Good",
      features: "",
      description: "",
      previousOwners: 1,
      serviceHistory: "Full",
      ...defaultValues,
    },
  });

  const allImages = watch("images");
  const mainImage = watch("mainImage");

  const handleFormSubmit = (data: UsedCarFormData) => {
    const otherImages = data.images.filter((img) => img !== data.mainImage);
    const payload = {
      brand: data.brand,
      model: data.model,
      year: Number(data.year),
      price: Number(data.price),
      mileage: Number(data.mileage),
      bodyType: data.bodyType,
      fuelType: data.fuelType,
      transmission: data.transmission,
      mpg: data.mpg,
      engine: data.engine,
      seating: Number(data.seating),
      image: data.mainImage,
      images: otherImages,
      condition: data.condition,
      features: data.features
        ? data.features.split(",").map((f) => f.trim())
        : [],
      description: data.description,
      previousOwners: Number(data.previousOwners),
      serviceHistory: data.serviceHistory,
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Brand</Label>
          <Input {...register("brand", { required: "Brand is required" })} />
          {errors.brand && <p className="text-sm text-red-500">{errors.brand.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>Model</Label>
          <Input {...register("model", { required: "Model is required" })} />
          {errors.model && <p className="text-sm text-red-500">{errors.model.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Year</Label>
          <Input type="number" {...register("year", { required: true, min: 1900 })} />
        </div>
        <div className="space-y-2">
          <Label>Price ($)</Label>
          <Input type="number" {...register("price", { required: true, min: 0 })} />
        </div>
        <div className="space-y-2">
          <Label>Mileage (km)</Label>
          <Input type="number" {...register("mileage", { required: true, min: 0 })} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Body Type</Label>
          <Input {...register("bodyType", { required: "Required" })} />
        </div>
        <div className="space-y-2">
          <Label>Fuel Type</Label>
          <Input {...register("fuelType", { required: "Required" })} />
        </div>
        <div className="space-y-2">
          <Label>Transmission</Label>
          <Input {...register("transmission", { required: "Required" })} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>MPG</Label>
          <Input {...register("mpg", { required: "Required" })} placeholder="e.g. 30 mpg" />
        </div>
        <div className="space-y-2">
          <Label>Engine</Label>
          <Input {...register("engine", { required: "Required" })} placeholder="e.g. 2.0L" />
        </div>
        <div className="space-y-2">
          <Label>Seating</Label>
          <Input type="number" {...register("seating", { required: true, min: 1 })} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Condition</Label>
          <Controller
            name="condition"
            control={control}
            rules={{ required: "Required" }}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {conditions.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-2">
          <Label>Previous Owners</Label>
          <Input type="number" {...register("previousOwners", { required: true, min: 0 })} />
        </div>
        <div className="space-y-2">
          <Label>Service History</Label>
          <Controller
            name="serviceHistory"
            control={control}
            rules={{ required: "Required" }}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {serviceHistoryOptions.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Description</Label>
        <Controller
          name="description"
          control={control}
          rules={{ required: "Required" }}
          render={({ field }) => (
            <Textarea {...field} rows={3} />
          )}
        />
        {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>Features (comma-separated)</Label>
        <Input {...register("features")} placeholder="GPS, Leather Seats, Sunroof" />
      </div>

      <MultiImageField
        images={allImages}
        mainImage={mainImage}
        onImagesChange={(imgs) => setValue("images", imgs)}
        onMainImageChange={(url) => setValue("mainImage", url)}
      />

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Saving..." : defaultValues ? "Update Used Car" : "Create Used Car"}
      </Button>
    </form>
  );
}
