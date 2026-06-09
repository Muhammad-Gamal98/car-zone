import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../../data/apiConfig";
import { useAuth } from "../../hooks/useAuth";
import { authFetch } from "../../lib/authFetch";
import { toast } from "sonner";

export function useAdminTransmissions() {
  const { accessToken, updateToken } = useAuth();
  return useQuery({
    queryKey: ["admin", "transmissions"],
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}/transmissions`,
        accessToken,
        {},
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to fetch transmissions");
      return await res.json();
    },
  });
}

export function useCreateTransmission() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const res = await authFetch(
        `${API_HOST}/transmissions`,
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
        throw new Error(err.message || "Failed to create transmission");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "transmissions"] });
      toast.success("Transmission created successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateTransmission() {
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
        `${API_HOST}/transmissions/${id}`,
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
        throw new Error(err.message || "Failed to update transmission");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "transmissions"] });
      toast.success("Transmission updated successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteTransmission() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(
        `${API_HOST}/transmissions/${id}`,
        accessToken,
        { method: "DELETE" },
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to delete transmission");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "transmissions"] });
      toast.success("Transmission deleted successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
