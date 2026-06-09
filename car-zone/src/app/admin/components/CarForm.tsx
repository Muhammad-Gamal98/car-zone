import { useForm, Controller } from "react-hook-form";
import { useMemo } from "react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { Switch } from "../../components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { MultiImageField } from "./MultiImageField";
import { useBrands } from "../../hooks/useBrands";
import { useBodyTypes } from "../../hooks/useBodyTypes";
import { useFuelTypes } from "../../hooks/useFuelTypes";
import { useTransmissions } from "../../hooks/useTransmissions";

export interface CarFormData {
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
  images: string[];
  mainImage: string;
  features: string;
  description: string;
  isFeatured?: boolean;
}

interface CarFormProps {
  defaultValues?: Partial<CarFormData>;
  onSubmit: (data: any) => void;
  isLoading: boolean;
}

function getId(item: any): string {
  return item?.id || item?._id || "";
}

export function CarForm({ defaultValues, onSubmit, isLoading }: CarFormProps) {
  const { data: brands } = useBrands();
  const { data: bodyTypes } = useBodyTypes();
  const { data: fuelTypes } = useFuelTypes();
  const { data: transmissions } = useTransmissions();

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CarFormData>({
    defaultValues: {
      brand: "",
      model: "",
      year: new Date().getFullYear(),
      price: 0,
      bodyType: "",
      fuelType: "",
      transmission: "",
      mileage: "",
      engine: "",
      seating: 5,
      images: [],
      mainImage: "",
      features: "",
      description: "",
      isFeatured: false,
      ...defaultValues,
    },
  });

  const allImages = watch("images");
  const mainImage = watch("mainImage");

  const handleFormSubmit = (data: CarFormData) => {
    const otherImages = data.images.filter((img) => img !== data.mainImage);
    const payload = {
      brand: data.brand,
      model: data.model,
      year: Number(data.year),
      price: Number(data.price),
      bodyType: data.bodyType,
      fuelType: data.fuelType,
      transmission: data.transmission,
      mileage: data.mileage,
      engine: data.engine,
      seating: Number(data.seating),
      image: data.mainImage,
      images: otherImages,
      features: data.features
        ? data.features.split(",").map((f) => f.trim())
        : [],
      description: data.description,
      isFeatured: data.isFeatured,
    };
    onSubmit(payload);
  };

  // Memoized maps for O(1) lookup
  const brandMap = useMemo(() => {
    const map: Record<string, string> = {};
    (brands || []).forEach((b: any) => {
      map[getId(b)] = b.name;
    });
    return map;
  }, [brands]);

  const bodyTypeMap = useMemo(() => {
    const map: Record<string, string> = {};
    (bodyTypes || []).forEach((b: any) => {
      map[getId(b)] = b.name;
    });
    return map;
  }, [bodyTypes]);

  const fuelTypeMap = useMemo(() => {
    const map: Record<string, string> = {};
    (fuelTypes || []).forEach((f: any) => {
      map[getId(f)] = f.name;
    });
    return map;
  }, [fuelTypes]);

  const transmissionMap = useMemo(() => {
    const map: Record<string, string> = {};
    (transmissions || []).forEach((t: any) => {
      map[getId(t)] = t.name;
    });
    return map;
  }, [transmissions]);

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-4 max-h-[70vh] overflow-y-auto pr-2"
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Brand</Label>
          <Controller
            name="brand"
            control={control}
            rules={{ required: "Brand is required" }}
            render={({ field }) => {
              console.log("🚀 ~ CarForm ~ field:", field.value);
              return (
                <Select
                  value={field.value || undefined}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select brand">
                      {brandMap[field.value] || "Select brand"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {(brands || []).map((b: any) => (
                      <SelectItem key={getId(b)} value={getId(b)}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              );
            }}
          />
          {errors.brand && (
            <p className="text-sm text-red-500">{errors.brand.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>Model</Label>
          <Input {...register("model", { required: "Model is required" })} />
          {errors.model && (
            <p className="text-sm text-red-500">{errors.model.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Year</Label>
          <Input
            type="number"
            {...register("year", { required: true, min: 1900 })}
          />
        </div>
        <div className="space-y-2">
          <Label>Price ($)</Label>
          <Input
            type="number"
            {...register("price", { required: true, min: 0 })}
          />
        </div>
        <div className="space-y-2">
          <Label>Seating</Label>
          <Input
            type="number"
            {...register("seating", { required: true, min: 1 })}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Body Type</Label>
          <Controller
            name="bodyType"
            control={control}
            rules={{ required: "Required" }}
            render={({ field }) => (
              <Select
                value={field.value || undefined}
                onValueChange={field.onChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select">
                    {bodyTypeMap[field.value] || "Select"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {(bodyTypes || []).map((b: any) => (
                    <SelectItem key={getId(b)} value={getId(b)}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-2">
          <Label>Fuel Type</Label>
          <Controller
            name="fuelType"
            control={control}
            rules={{ required: "Required" }}
            render={({ field }) => (
              <Select
                value={field.value || undefined}
                onValueChange={field.onChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select">
                    {fuelTypeMap[field.value] || "Select"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {(fuelTypes || []).map((f: any) => (
                    <SelectItem key={getId(f)} value={getId(f)}>
                      {f.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-2">
          <Label>Transmission</Label>
          <Controller
            name="transmission"
            control={control}
            rules={{ required: "Required" }}
            render={({ field }) => (
              <Select
                value={field.value || undefined}
                onValueChange={field.onChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select">
                    {transmissionMap[field.value] || "Select"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {(transmissions || []).map((t: any) => (
                    <SelectItem key={getId(t)} value={getId(t)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Mileage</Label>
          <Input
            {...register("mileage", { required: "Required" })}
            placeholder="e.g. 15,000 km"
          />
        </div>
        <div className="space-y-2">
          <Label>Engine</Label>
          <Input
            {...register("engine", { required: "Required" })}
            placeholder="e.g. 2.0L Turbo"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Description</Label>
        <Controller
          name="description"
          control={control}
          rules={{ required: "Required" }}
          render={({ field }) => <Textarea {...field} rows={3} />}
        />
        {errors.description && (
          <p className="text-sm text-red-500">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Features (comma-separated)</Label>
        <Input
          {...register("features")}
          placeholder="GPS, Leather Seats, Sunroof"
        />
      </div>

      <MultiImageField
        images={allImages}
        mainImage={mainImage}
        onImagesChange={(imgs) => setValue("images", imgs)}
        onMainImageChange={(url) => setValue("mainImage", url)}
      />

      <div className="flex items-center gap-3">
        <Controller
          name="isFeatured"
          control={control}
          render={({ field }) => (
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
        <Label>Featured Car</Label>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Saving..." : defaultValues ? "Update Car" : "Create Car"}
      </Button>
    </form>
  );
}
