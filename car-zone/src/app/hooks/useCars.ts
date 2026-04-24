import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../data/apiConfig";
import type { CarMutationPayload } from "../data/carForm";
import type { ICar } from "../data/cars";

interface CarsMeta {
  page?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export interface CarsApiResponse {
  data: ICar[];
  meta: CarsMeta;
}

export function useCars({
  page = 1,
  limit = 10,
}: { page?: number; limit?: number } = {}) {
  return useQuery({
    queryKey: ["cars", page, limit],
    queryFn: async () => {
      const res = await fetch(`${API_HOST}/cars?page=${page}&limit=${limit}`);
      if (!res.ok) throw new Error("Failed to fetch cars");
      return res.json();
    },
  });
}
// Fetch all cars without pagination
export function useAllCars() {
  return useQuery({
    queryKey: ["allCars"],
    queryFn: async () => {
      const res = await fetch(`${API_HOST}/cars`);
      if (!res.ok) throw new Error("Failed to fetch all cars");
      return res.json();
    },
  });
}
// Fetch cars with pagination and featured filter
async function fetchFeaturedCars({
  page = 1,
  limit = 10,
  isFeatured = true,
}: { page?: number; limit?: number; isFeatured?: boolean } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    isFeatured: String(isFeatured),
  });

  const res = await fetch(`${API_HOST}/cars?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch featured cars");

  return res.json();
}

// React Query hook for featured cars
export function useFeaturedCars({
  page = 1,
  limit = 10,
  isFeatured = true,
}: { page?: number; limit?: number; isFeatured?: boolean } = {}) {
  return useQuery({
    queryKey: ["featuredCars", page, limit, isFeatured],
    queryFn: () => fetchFeaturedCars({ page, limit, isFeatured }),
  });
}

export function useCarDetails(carId?: string) {
  return useQuery({
    queryKey: ["carDetails", carId],
    enabled: Boolean(carId),
    queryFn: async () => {
      const res = await fetch(`${API_HOST}/cars/${carId}`);
      if (!res.ok) throw new Error("Failed to fetch car details");
      return res.json();
    },
  });
}

async function saveCar(
  url: string,
  method: "POST" | "PATCH",
  payload: CarMutationPayload,
) {
  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.message || "Failed to save car");
  }

  return json;
}

export function useCreateCar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CarMutationPayload) =>
      saveCar(`${API_HOST}/cars`, "POST", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cars"] });
      queryClient.invalidateQueries({ queryKey: ["allCars"] });
      queryClient.invalidateQueries({ queryKey: ["featuredCars"] });
    },
  });
}

export function useUpdateCar(carId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CarMutationPayload) =>
      saveCar(`${API_HOST}/cars/${carId}`, "PATCH", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cars"] });
      queryClient.invalidateQueries({ queryKey: ["allCars"] });
      queryClient.invalidateQueries({ queryKey: ["featuredCars"] });
      queryClient.invalidateQueries({ queryKey: ["carDetails", carId] });
    },
  });
}
