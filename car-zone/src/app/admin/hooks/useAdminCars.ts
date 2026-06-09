import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../../data/apiConfig";
import { useAuth } from "../../hooks/useAuth";
import { authFetch } from "../../lib/authFetch";
import { toast } from "sonner";

export function useAdminCars({ page = 1, limit = 10 } = {}) {
  const { accessToken, updateToken } = useAuth();

  return useQuery({
    queryKey: ["admin", "cars", page, limit],
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}/cars?page=${page}&limit=${limit}`,
        accessToken,
        {},
        updateToken
      );
      if (!res.ok) throw new Error("Failed to fetch cars");
      return res.json();
    },
  });
}

export function useCreateCar() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await authFetch(
        `${API_HOST}/cars`,
        accessToken,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        updateToken
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to create car");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "cars"] });
      toast.success("Car created successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateCar() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await authFetch(
        `${API_HOST}/cars/${id}`,
        accessToken,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        updateToken
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to update car");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "cars"] });
      toast.success("Car updated successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useToggleCarEnabled() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isEnabled }: { id: string; isEnabled: boolean }) => {
      const res = await authFetch(
        `${API_HOST}/cars/${id}/enable`,
        accessToken,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isEnabled }),
        },
        updateToken
      );
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "cars"] });
      toast.success("Car status updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteCar() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(
        `${API_HOST}/cars/${id}`,
        accessToken,
        { method: "DELETE" },
        updateToken
      );
      if (!res.ok) throw new Error("Failed to delete car");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "cars"] });
      toast.success("Car deleted successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
