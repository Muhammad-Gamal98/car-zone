import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../../data/apiConfig";
import { useAuth } from "../../hooks/useAuth";
import { authFetch } from "../../lib/authFetch";
import { toast } from "sonner";

export function useAdminReservations({ page = 1, limit = 10 } = {}) {
  const { accessToken, updateToken } = useAuth();

  return useQuery({
    queryKey: ["admin", "reservations", page, limit],
    queryFn: async () => {
      const res = await authFetch(
        `${API_HOST}/reservations?page=${page}&limit=${limit}`,
        accessToken,
        {},
        updateToken
      );
      if (!res.ok) throw new Error("Failed to fetch reservations");
      return res.json();
    },
  });
}

export function useUpdateReservationStatus() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await authFetch(
        `${API_HOST}/reservations/${id}/status`,
        accessToken,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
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
      queryClient.invalidateQueries({ queryKey: ["admin", "reservations"] });
      toast.success("Reservation status updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
