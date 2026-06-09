import { useState } from "react";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import { ImageIcon, Link as LinkIcon, X, Plus, Star } from "lucide-react";

interface MultiImageFieldProps {
  images: string[];
  mainImage: string;
  onImagesChange: (images: string[]) => void;
  onMainImageChange: (url: string) => void;
  label?: string;
}

export function MultiImageField({
  images,
  mainImage,
  onImagesChange,
  onMainImageChange,
  label = "Images",
}: MultiImageFieldProps) {
  const [mode, setMode] = useState<"url" | "file">("url");
  const [urlInput, setUrlInput] = useState("");

  const addUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const updated = [...images, trimmed];
    onImagesChange(updated);
    if (!mainImage) onMainImageChange(trimmed);
    setUrlInput("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const updated = [...images, dataUrl];
      onImagesChange(updated);
      if (!mainImage) onMainImageChange(dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    const removed = images[index];
    const updated = images.filter((_, i) => i !== index);
    onImagesChange(updated);
    if (removed === mainImage) {
      onMainImageChange(updated[0] || "");
    }
  };

  const setAsMain = (url: string) => {
    onMainImageChange(url);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <div className="flex gap-1">
          <Button
            type="button"
            variant={mode === "url" ? "default" : "outline"}
            size="sm"
            onClick={() => setMode("url")}
          >
            <LinkIcon className="h-3 w-3 mr-1" />
            URL
          </Button>
          <Button
            type="button"
            variant={mode === "file" ? "default" : "outline"}
            size="sm"
            onClick={() => setMode("file")}
          >
            <ImageIcon className="h-3 w-3 mr-1" />
            Upload
          </Button>
        </div>
      </div>

      {mode === "url" ? (
        <div className="flex gap-2">
          <Input
            placeholder="https://example.com/image.jpg"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
          />
          <Button type="button" size="sm" onClick={addUrl}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <Input type="file" accept="image/*" onChange={handleFileChange} />
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {images.map((url, idx) => (
            <div
              key={idx}
              className={`relative group rounded-lg border-2 overflow-hidden ${
                url === mainImage ? "border-black" : "border-gray-200"
              }`}
            >
              <img
                src={url}
                alt={`Image ${idx + 1}`}
                className="h-20 w-full object-cover"
              />
              {url === mainImage && (
                <div className="absolute top-1 left-1 bg-black text-white text-[10px] px-1 rounded">
                  Main
                </div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                {url !== mainImage && (
                  <button
                    type="button"
                    onClick={() => setAsMain(url)}
                    className="p-1 bg-white rounded-full"
                    title="Set as main image"
                  >
                    <Star className="h-3 w-3 text-black" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="p-1 bg-red-500 rounded-full"
                  title="Remove"
                >
                  <X className="h-3 w-3 text-white" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {images.length === 0 && (
        <p className="text-sm text-gray-400">No images added yet. Add at least one image.</p>
      )}
    </div>
  );
}
