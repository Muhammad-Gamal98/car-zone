import { useForm, Controller } from "react-hook-form";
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

export interface SparePartFormData {
  name: string;
  category: string;
  brand: string;
  price: number;
  images: string[];
  mainImage: string;
  description: string;
  compatibility: string;
  inStock: boolean;
  partNumber: string;
  warranty: string;
  condition: string;
}

interface SparePartFormProps {
  defaultValues?: Partial<SparePartFormData>;
  onSubmit: (data: any) => void;
  isLoading: boolean;
}

const categories = [
  "Brakes",
  "Engine",
  "Ignition",
  "Electrical",
  "Lighting",
  "Maintenance",
  "Cooling",
  "Fuel System",
  "Suspension",
];

const partConditions = ["New", "Refurbished", "Used"];

export function SparePartForm({ defaultValues, onSubmit, isLoading }: SparePartFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SparePartFormData>({
    defaultValues: {
      name: "",
      category: "",
      brand: "",
      price: 0,
      images: [],
      mainImage: "",
      description: "",
      compatibility: "",
      inStock: true,
      partNumber: "",
      warranty: "",
      condition: "New",
      ...defaultValues,
    },
  });

  const allImages = watch("images");
  const mainImage = watch("mainImage");

  const handleFormSubmit = (data: SparePartFormData) => {
    const payload = {
      name: data.name,
      category: data.category,
      brand: data.brand,
      price: Number(data.price),
      image: data.mainImage,
      description: data.description,
      compatibility: data.compatibility
        ? data.compatibility.split(",").map((c) => c.trim())
        : [],
      inStock: data.inStock,
      partNumber: data.partNumber,
      warranty: data.warranty,
      condition: data.condition,
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Name</Label>
          <Input {...register("name", { required: "Name is required" })} />
          {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>Brand</Label>
          <Input {...register("brand", { required: "Brand is required" })} />
          {errors.brand && <p className="text-sm text-red-500">{errors.brand.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Category</Label>
          <Controller
            name="category"
            control={control}
            rules={{ required: "Required" }}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-2">
          <Label>Price ($)</Label>
          <Input type="number" {...register("price", { required: true, min: 0 })} />
        </div>
        <div className="space-y-2">
          <Label>Condition</Label>
          <Controller
            name="condition"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {partConditions.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Part Number</Label>
          <Input {...register("partNumber", { required: "Required" })} />
          {errors.partNumber && <p className="text-sm text-red-500">{errors.partNumber.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>Warranty</Label>
          <Input {...register("warranty", { required: "Required" })} placeholder="e.g. 2 years" />
          {errors.warranty && <p className="text-sm text-red-500">{errors.warranty.message}</p>}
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
        <Label>Compatibility (comma-separated car models)</Label>
        <Input {...register("compatibility")} placeholder="Toyota Camry 2020, Honda Civic 2021" />
      </div>

      <MultiImageField
        images={allImages}
        mainImage={mainImage}
        onImagesChange={(imgs) => setValue("images", imgs)}
        onMainImageChange={(url) => setValue("mainImage", url)}
      />

      <div className="flex items-center gap-3">
        <Controller
          name="inStock"
          control={control}
          render={({ field }) => (
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
        <Label>In Stock</Label>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Saving..." : defaultValues ? "Update Spare Part" : "Create Spare Part"}
      </Button>
    </form>
  );
}
