import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../data/apiConfig";
import { useAuth } from "./useAuth";
import { authFetch } from "../lib/authFetch";
import { toast } from "sonner";
import { ProductTypeEnum } from "../../common/productType.enum";
import { ReservationStatusEnum } from "../../common/reservationStatus.enum";

export interface Reservation {
  _id: string;
  userId: string;
  type: ProductTypeEnum;
  typeId: any;
  status: ReservationStatusEnum;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReservationInput {
  type: ProductTypeEnum;
  typeId: string;
  note?: string;
}

export function useCreateReservation() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateReservationInput) => {
      const res = await authFetch(
        `${API_HOST}/reservations`,
        accessToken,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to create reservation");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userReservations"] });
      toast.success("Reservation created successfully");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });
}

export function useUserReservations(
  queryParams?: Record<string, string | number | boolean>,
  options?: { enabled?: boolean },
) {
  const { accessToken, updateToken } = useAuth();

  // Serialize query params using URLSearchParams
  const queryString = queryParams
    ? (() => {
        const params = new URLSearchParams();

        Object.entries(queryParams).forEach(([k, v]) => {
          if (v === undefined || v === null) return;
          if (Array.isArray(v)) {
            v.forEach((val) => params.append(k, String(val)));
          } else {
            params.append(k, String(v));
          }
        });
        const str = params.toString();
        return str ? `?${str}` : "";
      })()
    : "";

  return useQuery({
    queryKey: ["userReservations", queryParams],
    queryFn: async () => {
      console.log("🚀 ~ useUserReservations ~ queryString:", queryString);
      const res = await authFetch(
        `${API_HOST}/reservations/my${queryString}`,
        accessToken,
        {},
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to fetch reservations");
      const json = (await res.json()) as Reservation[];
      console.log("🚀 ~ useUserReservations ~ json:", json);
      return json;
    },
    enabled: !!accessToken && options?.enabled !== false,
  });
}

export function useUserReservationDetails(id?: string) {
  const { accessToken, updateToken } = useAuth();

  return useQuery({
    queryKey: ["userReservation", id],
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}/reservations/my/${id}`,
        accessToken,
        {},
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to fetch reservation details");
      return res.json();
    },
    enabled: !!accessToken && !!id,
  });
}

export function useCancelReservation() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(
        `${API_HOST}/reservations/${id}/cancel`,
        accessToken,
        { method: "PATCH" },
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to cancel reservation");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userReservations"] });
      toast.success("Reservation cancelled");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });
}
