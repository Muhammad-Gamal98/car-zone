import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Badge } from "../../components/ui/badge";
import { useState } from "react";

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

export function MaintenanceDetailsModal({
  open,
  onClose,
  maintenance,
  onStatusChange,
  isUpdating,
}: {
  open: boolean;
  onClose: () => void;
  maintenance: any;
  onStatusChange: (status: string, adminNote?: string) => void;
  isUpdating: boolean;
}) {
  const [adminNote, setAdminNote] = useState(maintenance?.adminNote || "");
  const [selectedStatus, setSelectedStatus] = useState(
    maintenance?.status || ""
  );

  const handleSubmit = () => {
    onStatusChange(selectedStatus, adminNote);
  };

  if (!maintenance) return null;

  const user = maintenance.userId || {};
  const item = maintenance.typeId || {};

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Maintenance Request Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* User Information */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">User Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <DetailRow label="Name" value={user.userName || user.email} />
              <DetailRow label="Email" value={user.email} />
              <DetailRow label="Phone" value={user.phone || "—"} />
              <DetailRow label="Address" value={user.address || "—"} />
            </div>
          </div>

          {/* Car Information */}
          {item && typeof item === "object" && (
            <div className="space-y-3 pt-4 border-t">
              <h3 className="font-semibold text-lg">Car Information</h3>
              <div className="grid grid-cols-2 gap-4">
                {item.brand && (
                  <DetailRow
                    label="Brand"
                    value={
                      typeof item.brand === "object"
                        ? item.brand.name
                        : item.brand
                    }
                  />
                )}
                {item.model && <DetailRow label="Model" value={item.model} />}
                {item.year && <DetailRow label="Year" value={item.year} />}
                {item.price && (
                  <DetailRow
                    label="Price"
                    value={`$${item.price.toLocaleString()}`}
                  />
                )}
              </div>
            </div>
          )}

          {/* Maintenance Request Details */}
          <div className="space-y-3 pt-4 border-t">
            <h3 className="font-semibold text-lg">Request Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <DetailRow
                label="Type"
                value={typeLabels[maintenance.type] || maintenance.type}
              />
              <DetailRow
                label="Date"
                value={new Date(maintenance.createdAt).toLocaleString()}
              />
            </div>

            {/* User Note */}
            {maintenance.note && (
              <div className="p-3 bg-gray-50 rounded border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">User Note:</p>
                <p className="text-sm text-gray-800">{maintenance.note}</p>
              </div>
            )}
          </div>

          {/* Status and Admin Note */}
          <div className="space-y-3 pt-4 border-t">
            <h3 className="font-semibold text-lg">Status & Admin Notes</h3>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                disabled={isUpdating}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Admin Note (Optional)
              </label>
              <textarea
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Add a note for the user..."
                disabled={isUpdating}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={3}
              />
            </div>

            {/* Current Status Badge */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Current Status:</span>
              <Badge className={statusColors[maintenance.status]}>
                {maintenance.status}
              </Badge>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4 border-t">
            <button
              onClick={onClose}
              disabled={isUpdating}
              className="flex-1 py-2 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isUpdating}
              className="flex-1 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
            >
              {isUpdating ? "Updating..." : "Update Status"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value?: string | number;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-gray-500 uppercase tracking-wide mb-1">
        {label}
      </span>
      <span className="font-medium text-gray-800">{value || "—"}</span>
    </div>
  );
}
