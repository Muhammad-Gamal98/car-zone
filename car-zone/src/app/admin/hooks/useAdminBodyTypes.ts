import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../../data/apiConfig";
import { useAuth } from "../../hooks/useAuth";
import { authFetch } from "../../lib/authFetch";
import { toast } from "sonner";

export function useAdminBodyTypes() {
  const { accessToken, updateToken } = useAuth();
  return useQuery({
    queryKey: ["admin", "body-types"],
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}/body-types`,
        accessToken,
        {},
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to fetch body types");
      return await res.json();
    },
  });
}

export function useCreateBodyType() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const res = await authFetch(
        `${API_HOST}/body-types`,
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
        throw new Error(err.message || "Failed to create body type");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "body-types"] });
      toast.success("Body type created successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateBodyType() {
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
        `${API_HOST}/body-types/${id}`,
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
        throw new Error(err.message || "Failed to update body type");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "body-types"] });
      toast.success("Body type updated successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteBodyType() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await authFetch(
        `${API_HOST}/body-types/${id}`,
        accessToken,
        { method: "DELETE" },
        updateToken,
      );
      if (!res.ok) throw new Error("Failed to delete body type");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "body-types"] });
      toast.success("Body type deleted successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
