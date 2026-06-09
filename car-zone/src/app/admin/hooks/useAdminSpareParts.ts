import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../../data/apiConfig";
import { useAuth } from "../../hooks/useAuth";
import { authFetch } from "../../lib/authFetch";
import { toast } from "sonner";

export function useAdminSpareParts({ page = 1, limit = 10 } = {}) {
  const { accessToken, updateToken } = useAuth();

  return useQuery({
    queryKey: ["admin", "spareParts", page, limit],
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}/spare-parts?page=${page}&limit=${limit}`,
        accessToken,
        {},
        updateToken
      );
      if (!res.ok) throw new Error("Failed to fetch spare parts");
      return res.json();
    },
  });
}

export function useCreateSparePart() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await authFetch(
        `${API_HOST}/spare-parts`,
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
        throw new Error(err.message || "Failed to create spare part");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "spareParts"] });
      toast.success("Spare part created successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateSparePart() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await authFetch(
        `${API_HOST}/spare-parts/${id}`,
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
        throw new Error(err.message || "Failed to update spare part");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "spareParts"] });
      toast.success("Spare part updated successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useToggleSparePartEnabled() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isEnabled }: { id: string; isEnabled: boolean }) => {
      const res = await authFetch(
        `${API_HOST}/spare-parts/${id}/enable`,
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
      queryClient.invalidateQueries({ queryKey: ["admin", "spareParts"] });
      toast.success("Spare part status updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteSparePart() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(
        `${API_HOST}/spare-parts/${id}`,
        accessToken,
        { method: "DELETE" },
        updateToken
      );
      if (!res.ok) throw new Error("Failed to delete spare part");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "spareParts"] });
      toast.success("Spare part deleted successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
