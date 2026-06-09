import { useState } from "react";
import {
  useUserReservations,
  useUserReservationDetails,
  useCancelReservation,
  type Reservation,
} from "../../hooks/useUserReservations";
import { useCreateMaintenance } from "../../hooks/useMaintenance";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Spinner } from "../../components/Spinner";
import { ReservationStatusEnum } from "../../../common/reservationStatus.enum";
import { ProductTypeEnum } from "../../../common/productType.enum";
import { Link } from "react-router-dom";
import {
  Calendar,
  MapPin,
  DollarSign,
  Wrench,
  CalendarCheck2,
} from "lucide-react";

const statusColors: Record<string, string> = {
  [ReservationStatusEnum.PENDING]: "bg-yellow-100 text-yellow-800",
  [ReservationStatusEnum.CONFIRMED]: "bg-green-100 text-green-800",
  [ReservationStatusEnum.CANCELLED]: "bg-red-100 text-red-800",
  [ReservationStatusEnum.COMPLETED]: "bg-blue-100 text-blue-800",
  [ReservationStatusEnum.REJECTED]: "bg-gray-100 text-gray-800",
};

const typeLabels: Record<string, string> = {
  [ProductTypeEnum.CAR]: "New Car",
  [ProductTypeEnum.USED_CAR]: "Used Car",
  [ProductTypeEnum.SPARE_PART]: "Spare Part",
};

const typeColors: Record<string, string> = {
  [ProductTypeEnum.CAR]: "border-blue-200 bg-blue-50",
  [ProductTypeEnum.USED_CAR]: "border-purple-200 bg-purple-50",
  [ProductTypeEnum.SPARE_PART]: "border-orange-200 bg-orange-50",
};

type FilterType =
  | "ALL"
  | ProductTypeEnum.CAR
  | ProductTypeEnum.USED_CAR
  | ProductTypeEnum.SPARE_PART;

export function ReservationsSection() {
  const { data: reservations, isLoading } = useUserReservations();
  const cancelMutation = useCancelReservation();
  const maintenanceMutation = useCreateMaintenance();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<FilterType>("ALL");
  const [maintenanceDialogOpen, setMaintenanceDialogOpen] = useState(false);
  const [selectedReservationForMaintenance, setSelectedReservationForMaintenance] = useState<Reservation | null>(null);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  const sorted = [...(reservations || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const filtered = sorted.filter((res) => {
    if (filterType === "ALL") return true;
    return res.type === filterType;
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Reservations</h1>

      {sorted.length === 0 ? (
        <p className="text-gray-500 text-center py-12">
          You don't have any reservations yet.
        </p>
      ) : (
        <>
          {/* Filter Tabs */}
          <div className="flex gap-2 mb-6 flex-wrap">
            <FilterTab
              label="All"
              isActive={filterType === "ALL"}
              onClick={() => setFilterType("ALL")}
              count={sorted.length}
            />
            <FilterTab
              label="New Cars"
              isActive={filterType === ProductTypeEnum.CAR}
              onClick={() => setFilterType(ProductTypeEnum.CAR)}
              count={
                sorted.filter((r) => r.type === ProductTypeEnum.CAR).length
              }
            />
            <FilterTab
              label="Used Cars"
              isActive={filterType === ProductTypeEnum.USED_CAR}
              onClick={() => setFilterType(ProductTypeEnum.USED_CAR)}
              count={
                sorted.filter((r) => r.type === ProductTypeEnum.USED_CAR).length
              }
            />
            <FilterTab
              label="Spare Parts"
              isActive={filterType === ProductTypeEnum.SPARE_PART}
              onClick={() => setFilterType(ProductTypeEnum.SPARE_PART)}
              count={
                sorted.filter((r) => r.type === ProductTypeEnum.SPARE_PART)
                  .length
              }
            />
          </div>

          {/* Cards Grid */}
          {filtered.length === 0 ? (
            <p className="text-gray-500 text-center py-12">
              No reservations found for this filter.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((reservation) => (
                <ReservationCard
                  key={reservation._id}
                  reservation={reservation}
                  onViewDetails={() => setSelectedId(reservation._id)}
                  onCancel={() => cancelMutation.mutate(reservation._id)}
                  isCancelling={cancelMutation.isPending}
                  onRequestMaintenance={() => {
                    setSelectedReservationForMaintenance(reservation);
                    setMaintenanceDialogOpen(true);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ReservationDetailDialog
        reservationId={selectedId}
        open={!!selectedId}
        onClose={() => setSelectedId(null)}
      />

      <MaintenanceRequestDialog
        open={maintenanceDialogOpen}
        onClose={() => {
          setMaintenanceDialogOpen(false);
          setSelectedReservationForMaintenance(null);
        }}
        reservation={selectedReservationForMaintenance}
        isSubmitting={maintenanceMutation.isPending}
        onSubmit={(note) => {
          if (!selectedReservationForMaintenance) return;
          maintenanceMutation.mutate(
            {
              type: selectedReservationForMaintenance.type,
              typeId: selectedReservationForMaintenance.typeId?.id || selectedReservationForMaintenance.typeId,
              reservationId: selectedReservationForMaintenance._id,
              note,
            },
            {
              onSuccess: () => {
                setMaintenanceDialogOpen(false);
                setSelectedReservationForMaintenance(null);
              },
            },
          );
        }}
      />
    </div>
  );
}

function FilterTab({
  label,
  isActive,
  onClick,
  count,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg border-2 transition-colors ${
        isActive
          ? "bg-black text-white border-black"
          : "bg-white text-black border-gray-200 hover:border-gray-400"
      }`}
    >
      {label} ({count})
    </button>
  );
}

function ReservationCard({
  reservation,
  onViewDetails,
  onCancel,
  isCancelling,
  onRequestMaintenance,
}: {
  reservation: Reservation;
  onViewDetails: () => void;
  onCancel: () => void;
  isCancelling: boolean;
  onRequestMaintenance: () => void;
}) {
  const item = reservation.typeId;
  const itemName = getItemName(reservation);
  const itemImage = getItemImage(reservation);

  const cardClass =
    typeColors[reservation.type] || "border-gray-200 bg-gray-50";

  return (
    <div
      className={`border-2 rounded-lg overflow-hidden transition-all hover:shadow-lg ${cardClass}`}
    >
      {/* Image Section */}
      {itemImage && (
        <div className="aspect-video overflow-hidden bg-gray-200">
          <img
            src={itemImage}
            alt={itemName}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Content Section */}
      <div className="p-5">
        {/* Header with Type and Status */}
        <div className="flex items-start justify-between mb-3">
          <Badge className="bg-gray-200 text-gray-800">
            {typeLabels[reservation.type] || reservation.type}
          </Badge>
          <Badge className={statusColors[reservation.status]}>
            {reservation.status}
          </Badge>
        </div>

        {/* Item Name */}
        <h3 className="text-lg font-semibold text-black mb-3">{itemName}</h3>

        {/* Item Details */}
        <div className="space-y-2 mb-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <CalendarCheck2 size={16} />
            <span>{new Date(reservation.createdAt).toLocaleDateString()}</span>
          </div>

          {item && typeof item === "object" && item.price && (
            <div className="flex items-center gap-2">
              <DollarSign size={16} />
              <span>${item.price.toLocaleString()}</span>
            </div>
          )}

          {item && typeof item === "object" && item.year && (
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>{item.year}</span>
            </div>
          )}
        </div>

        {/* Note */}
        {reservation.note && (
          <div className="mb-4 p-3 bg-white bg-opacity-50 rounded text-sm text-gray-700 border border-gray-200">
            <p className="font-medium mb-1">Note:</p>
            <p className="line-clamp-2">{reservation.note}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          <Link
            to={`/reservation/${reservation.type.toLowerCase()}/${reservation.typeId.id}`}
            state={{ from: location.pathname }}
            className="block w-full py-2 rounded-lg px-4 bg-black text-white  hover:bg-gray-800 transition-colors text-center "
          >
            View Details
          </Link>

          {/* Maintenance Request Button for Completed Car Reservations */}
          {reservation.status === ReservationStatusEnum.COMPLETED &&
            reservation.type === ProductTypeEnum.CAR && (
              <button
                onClick={onRequestMaintenance}
                className="block w-full py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Wrench size={16} className="inline mr-2" />
                Request Maintenance
              </button>
            )}

          {/* Cancel Button for Pending Reservations */}
          {reservation.status === ReservationStatusEnum.PENDING && (
            <button
              onClick={onCancel}
              disabled={isCancelling}
              className="w-full py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors text-sm font-medium disabled:opacity-50"
            >
              {isCancelling ? "Cancelling..." : "Cancel Reservation"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function getItemName(reservation: Reservation): string {
  const item = reservation.typeId;
  if (!item || typeof item === "string") return "—";
  if (item.brand && item.model)
    return `${item.brand.name || item.brand} ${item.model}`;
  if (item.name) return item.name;
  return "—";
}

function getItemImage(reservation: Reservation): string | null {
  const item = reservation.typeId;
  if (!item || typeof item === "string") return null;
  return item.image || null;
}

function ReservationDetailDialog({
  reservationId,
  open,
  onClose,
}: {
  reservationId: string | null;
  open: boolean;
  onClose: () => void;
}) {
  const { data, isLoading } = useUserReservationDetails(
    reservationId || undefined,
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Reservation Details</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : data ? (
          <div className="space-y-6">
            {/* Reservation Info */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Reservation Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <DetailRow
                  label="Type"
                  value={typeLabels[data.type] || data.type}
                />
                <DetailRow label="Status">
                  <Badge className={statusColors[data.status]}>
                    {data.status}
                  </Badge>
                </DetailRow>
                <DetailRow
                  label="Date"
                  value={new Date(data.createdAt).toLocaleString()}
                />
                <DetailRow
                  label="Last Updated"
                  value={new Date(data.updatedAt).toLocaleString()}
                />
              </div>
              {data.note && (
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <p className="text-sm text-gray-600 mb-1">Note:</p>
                  <p className="text-sm text-gray-800">{data.note}</p>
                </div>
              )}
            </div>

            {/* Item Details */}
            {data.typeId && typeof data.typeId === "object" && (
              <div className="space-y-3 pt-4 border-t">
                <h3 className="font-semibold text-lg">Item Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  {data.typeId.brand && (
                    <DetailRow
                      label="Brand"
                      value={
                        typeof data.typeId.brand === "object"
                          ? data.typeId.brand.name
                          : data.typeId.brand
                      }
                    />
                  )}
                  {data.typeId.model && (
                    <DetailRow label="Model" value={data.typeId.model} />
                  )}
                  {data.typeId.name && (
                    <DetailRow label="Name" value={data.typeId.name} />
                  )}
                  {data.typeId.price && (
                    <DetailRow
                      label="Price"
                      value={`$${data.typeId.price.toLocaleString()}`}
                    />
                  )}
                  {data.typeId.year && (
                    <DetailRow label="Year" value={data.typeId.year} />
                  )}
                  {data.typeId.category && (
                    <DetailRow label="Category" value={data.typeId.category} />
                  )}
                  {data.typeId.partNumber && (
                    <DetailRow
                      label="Part Number"
                      value={data.typeId.partNumber}
                    />
                  )}
                  {data.typeId.condition && (
                    <DetailRow
                      label="Condition"
                      value={data.typeId.condition}
                    />
                  )}
                </div>

                {/* View Full Details Button */}
                <div className="pt-4">
                  <ViewDetailsButton reservation={data} />
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">
            Could not load reservation details.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ViewDetailsButton({ reservation }: { reservation: Reservation }) {
  let detailsLink = "";

  if (reservation.type === ProductTypeEnum.CAR) {
    detailsLink = `/car/${reservation.typeId?.id || reservation.typeId}`;
  } else if (reservation.type === ProductTypeEnum.USED_CAR) {
    detailsLink = `/used-cars/${reservation.typeId?.id || reservation.typeId}`;
  } else if (reservation.type === ProductTypeEnum.SPARE_PART) {
    detailsLink = `/spare-part/${reservation.typeId?.id || reservation.typeId}`;
  }

  if (!detailsLink) return null;

  return (
    <Link
      to={detailsLink}
      className="block w-full py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors text-center font-medium"
    >
      View Full Item Details
    </Link>
  );
}

function DetailRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string | number;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-gray-500 uppercase tracking-wide mb-1">
        {label}
      </span>
      {children || <span className="font-medium text-gray-800">{value}</span>}
    </div>
  );
}

function MaintenanceRequestDialog({
  open,
  onClose,
  reservation,
  isSubmitting,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  reservation: Reservation | null;
  isSubmitting: boolean;
  onSubmit: (note: string) => void;
}) {
  const [note, setNote] = useState("");

  const handleSubmit = () => {
    if (!note.trim()) {
      return;
    }
    onSubmit(note);
    setNote("");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Request Maintenance</DialogTitle>
        </DialogHeader>
        {reservation && (
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded border border-gray-200">
              <p className="text-sm text-gray-600 mb-1">Car:</p>
              <p className="font-medium text-gray-800">
                {reservation.typeId?.brand?.name || reservation.typeId?.brand}{" "}
                {reservation.typeId?.model}
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Maintenance Note <span className="text-red-500">*</span>
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Describe the maintenance needed (minimum 10 characters)..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={4}
                minLength={10}
              />
              <p className="text-xs text-gray-500">
                {note.length}/10 characters minimum
              </p>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 py-2 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || note.length < 10}
                className="flex-1 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
