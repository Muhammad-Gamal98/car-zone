// ...existing code...
import {
  useAdminReservations,
  useUpdateReservationStatus,
} from "../hooks/useAdminReservations";
import { DataTable, type Column } from "../components/DataTable";
import { ReservationStatusSelect } from "../components/ReservationStatusSelect";
import { Badge } from "../../components/ui/badge";
import { Eye } from "lucide-react";
import { useState } from "react";
import { ReservationDetailsModal } from "../components/ReservationDetailsModal";
import { ReservationStatusEnum } from "../../../common/reservationStatus.enum";

const statusColors: Record<string, string> = {
  [ReservationStatusEnum.PENDING]: "bg-yellow-100 text-yellow-800",
  [ReservationStatusEnum.CONFIRMED]: "bg-green-100 text-green-800",
  [ReservationStatusEnum.CANCELLED]: "bg-red-100 text-red-800",
  [ReservationStatusEnum.COMPLETED]: "bg-blue-100 text-blue-800",
  [ReservationStatusEnum.REJECTED]: "bg-gray-100 text-gray-800",
};

const typeLabels: Record<string, string> = {
  CAR: "New Car",
  USED_CAR: "Used Car",
  SPARE_PART: "Spare Part",
};

export function ReservationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminReservations({ page, limit: 10 });
  const updateStatus = useUpdateReservationStatus();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<any | null>(
    null,
  );

  const reservations = data?.data || data || [];
  const totalPages = data?.meta?.totalPages || 1;

  const handleOpenDetails = (reservation: any) => {
    setSelectedReservation(reservation);
    setDetailsOpen(true);
  };
  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedReservation(null);
  };

  const columns: Column<any>[] = [
    {
      key: "type",
      header: "Type",
      render: (r) => typeLabels[r.type] || r.type,
    },
    {
      key: "item / name",
      header: "Item / Name",
      render: (r) => {
        const item = r.typeId;
        console.log("🚀 ~ ReservationsPage ~ item:", item);
        if (!item || typeof item === "string") return "—";
        if (item.brand && item.model)
          return `${item.brand.name ?? item.brand}  / ${item.model}`;
        if (item.brand && item.name) return `${item.brand} / ${item.name}`;
        return "—";
      },
    },
    {
      key: "userId",
      header: "User ID",
      render: (r) => r.userId?._id || "—",
    },
    {
      key: "userName",
      header: "User Name",
      render: (r) => r.userId?.userName || r.userId?.email || "—",
    },
    {
      key: "userPhone",
      header: "Phone",
      render: (r) => r.userId?.phone || "—",
    },

    {
      key: "price",
      header: "Price",
      render: (r) => r.typeId?.price ?? "—",
    },
    {
      key: "date",
      header: "Date",
      render: (r) => new Date(r.createdAt).toLocaleDateString(),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <Badge className={statusColors[r.status]}>{r.status}</Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <div className="flex gap-2 items-center">
          <button
            type="button"
            className="p-1 rounded hover:bg-gray-100"
            title="View Details"
            onClick={() => handleOpenDetails(r)}
          >
            <Eye className="w-5 h-5 text-blue-600" />
          </button>
          <ReservationStatusSelect
            value={r.status}
            onChange={(status) => updateStatus.mutate({ id: r._id, status })}
            disabled={
              updateStatus.isPending ||
              r.status === ReservationStatusEnum.CANCELLED ||
              r.status === ReservationStatusEnum.COMPLETED
            }
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        title="Reservations"
        columns={columns}
        data={Array.isArray(reservations) ? reservations : []}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
      <ReservationDetailsModal
        open={detailsOpen}
        onClose={handleCloseDetails}
        reservation={
          selectedReservation && formatReservationForModal(selectedReservation)
        }
      />
    </>
  );
  // Helper to format reservation for modal
  function formatReservationForModal(reservation: any) {
    console.log("🚀 ~ formatReservationForModal ~ reservation:", reservation);
    // Normalize user and item fields for modal
    const user = reservation.userId || reservation.user || {};
    let item = reservation.typeId || reservation.item || {};
    // If item is a string (not populated), fallback to empty
    if (typeof item === "string") item = {};
    return { ...reservation, user, item };
  }
}
