import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API_HOST } from "../data/apiConfig";
import { useAuth } from "./useAuth";
import { authFetch } from "../lib/authFetch";
import { toast } from "sonner";

export interface CreateMaintenanceInput {
  type: string;
  typeId: string;
  reservationId: string;
  note: string;
}

export function useCreateMaintenance() {
  const { accessToken, updateToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateMaintenanceInput) => {
      const res = await authFetch(
        `${API_HOST}/maintenance`,
        accessToken,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
        updateToken,
      );
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create maintenance request");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userReservations"] });
      toast.success("Maintenance request created successfully");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });
}
