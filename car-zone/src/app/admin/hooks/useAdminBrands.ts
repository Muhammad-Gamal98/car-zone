import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../../data/apiConfig";
import { useAuth } from "../../hooks/useAuth";
import { authFetch } from "../../lib/authFetch";
import { toast } from "sonner";

export function useAdminBrands() {
  const { accessToken, updateToken } = useAuth();
  return useQuery({
    queryKey: ["admin", "brands"],
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}/brands`,
        accessToken,
        {},
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to fetch brands");
      return await res.json();
    },
  });
}

export function useCreateBrand() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const res = await authFetch(
        `${API_HOST}/brands`,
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
        throw new Error(err.message || "Failed to create brand");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brands"] });
      toast.success("Brand created successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateBrand() {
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
        `${API_HOST}/brands/${id}`,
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
        throw new Error(err.message || "Failed to update brand");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brands"] });
      toast.success("Brand updated successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteBrand() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(
        `${API_HOST}/brands/${id}`,
        accessToken,
        { method: "DELETE" },
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to delete brand");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brands"] });
      toast.success("Brand deleted successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
