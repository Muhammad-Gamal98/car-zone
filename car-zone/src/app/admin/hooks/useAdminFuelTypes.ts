import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../../data/apiConfig";
import { useAuth } from "../../hooks/useAuth";
import { authFetch } from "../../lib/authFetch";
import { toast } from "sonner";

export function useAdminFuelTypes() {
  const { accessToken, updateToken } = useAuth();
  return useQuery({
    queryKey: ["admin", "fuel-types"],
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}/fuel-types`,
        accessToken,
        {},
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to fetch fuel types");
      return await res.json();
    },
  });
}

export function useCreateFuelType() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const res = await authFetch(
        `${API_HOST}/fuel-types`,
        accessToken,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        updateToken,
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to create fuel type");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "fuel-types"] });
      toast.success("Fuel type created successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateFuelType() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: { name: string };
    }) => {
      const res = await authFetch(
        `${API_HOST}/fuel-types/${id}`,
        accessToken,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        updateToken,
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to update fuel type");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "fuel-types"] });
      toast.success("Fuel type updated successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteFuelType() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(
        `${API_HOST}/fuel-types/${id}`,
        accessToken,
        { method: "DELETE" },
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to delete fuel type");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "fuel-types"] });
      toast.success("Fuel type deleted successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
