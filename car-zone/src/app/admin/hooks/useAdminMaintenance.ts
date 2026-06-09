import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../../data/apiConfig";
import { useAuth } from "../../hooks/useAuth";
import { authFetch } from "../../lib/authFetch";
import { toast } from "sonner";

export function useAdminMaintenance({ page = 1, limit = 10 } = {}) {
  const { accessToken, updateToken } = useAuth();

  return useQuery({
    queryKey: ["admin", "maintenance", page, limit],
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}/maintenance?page=${page}&limit=${limit}`,
        accessToken,
        {},
        updateToken
      );
      if (!res.ok) throw new Error("Failed to fetch maintenance requests");
      return res.json();
    },
  });
}

export function useUpdateMaintenanceStatus() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
      adminNote,
    }: {
      id: string;
      status: string;
      adminNote?: string;
    }) => {
      const res = await authFetch(
        `${API_HOST}/maintenance/${id}/status`,
        accessToken,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, adminNote }),
        },
        updateToken
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to update status");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "maintenance"] });
      toast.success("Maintenance status updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
