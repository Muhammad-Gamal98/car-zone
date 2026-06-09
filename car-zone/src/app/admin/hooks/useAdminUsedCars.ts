import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../../data/apiConfig";
import { useAuth } from "../../hooks/useAuth";
import { authFetch } from "../../lib/authFetch";
import { toast } from "sonner";

export function useAdminUsedCars({ page = 1, limit = 10 } = {}) {
  const { accessToken, updateToken } = useAuth();

  return useQuery({
    queryKey: ["admin", "usedCars", page, limit],
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}/used-cars?page=${page}&limit=${limit}`,
        accessToken,
        {},
        updateToken
      );
      if (!res.ok) throw new Error("Failed to fetch used cars");
      return res.json();
    },
  });
}

export function useCreateUsedCar() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await authFetch(
        `${API_HOST}/used-cars`,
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
        throw new Error(err.message || "Failed to create used car");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "usedCars"] });
      toast.success("Used car created successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateUsedCar() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await authFetch(
        `${API_HOST}/used-cars/${id}`,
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
        throw new Error(err.message || "Failed to update used car");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "usedCars"] });
      toast.success("Used car updated successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useToggleUsedCarEnabled() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isEnabled }: { id: string; isEnabled: boolean }) => {
      const res = await authFetch(
        `${API_HOST}/used-cars/${id}/enable`,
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
      queryClient.invalidateQueries({ queryKey: ["admin", "usedCars"] });
      toast.success("Used car status updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteUsedCar() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(
        `${API_HOST}/used-cars/${id}`,
        accessToken,
        { method: "DELETE" },
        updateToken
      );
      if (!res.ok) throw new Error("Failed to delete used car");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "usedCars"] });
      toast.success("Used car deleted successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
