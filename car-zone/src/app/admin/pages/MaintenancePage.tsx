import { useState } from "react";
import {
  useAdminMaintenance,
  useUpdateMaintenanceStatus,
} from "../hooks/useAdminMaintenance";
import { DataTable, type Column } from "../components/DataTable";
import { Badge } from "../../components/ui/badge";
import { Eye } from "lucide-react";
import { MaintenanceDetailsModal } from "../components/MaintenanceDetailsModal";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  "in-progress": "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const typeLabels: Record<string, string> = {
  car: "New Car",
  "used-car": "Used Car",
};

export function MaintenancePage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminMaintenance({ page, limit: 10 });
  const updateStatus = useUpdateMaintenanceStatus();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedMaintenance, setSelectedMaintenance] = useState<any | null>(
    null
  );

  const maintenance = data?.data || data || [];
  const totalPages = data?.meta?.totalPages || 1;

  const handleOpenDetails = (item: any) => {
    setSelectedMaintenance(item);
    setDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedMaintenance(null);
  };

  const handleStatusChange = (status: string, adminNote?: string) => {
    if (!selectedMaintenance) return;
    updateStatus.mutate(
      { id: selectedMaintenance._id, status, adminNote },
      {
        onSuccess: () => {
          handleCloseDetails();
        },
      }
    );
  };

  const columns: Column<any>[] = [
    {
      key: "type",
      header: "Type",
      render: (r) => typeLabels[r.type] || r.type,
    },
    {
      key: "car",
      header: "Car",
      render: (r) => {
        const item = r.typeId;
        if (!item || typeof item === "string") return "—";
        if (item.brand && item.model)
          return `${item.brand.name ?? item.brand} / ${item.model}`;
        return "—";
      },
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
      key: "note",
      header: "Note",
      render: (r) => (
        <span className="line-clamp-2 text-sm text-gray-600">{r.note}</span>
      ),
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
        <button
          type="button"
          className="p-1 rounded hover:bg-gray-100"
          title="View Details"
          onClick={() => handleOpenDetails(r)}
        >
          <Eye className="w-5 h-5 text-blue-600" />
        </button>
      ),
    },
  ];

  return (
    <>
      <DataTable
        title="Maintenance Requests"
        columns={columns}
        data={Array.isArray(maintenance) ? maintenance : []}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
      <MaintenanceDetailsModal
        open={detailsOpen}
        onClose={handleCloseDetails}
        maintenance={selectedMaintenance}
        onStatusChange={handleStatusChange}
        isUpdating={updateStatus.isPending}
      />
    </>
  );
}
