import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { X } from "lucide-react";
import { ProductTypeEnum } from "../../../common/productType.enum";

interface ReservationDetailsModalProps {
  open: boolean;
  onClose: () => void;
  reservation: any | null;
}

export function ReservationDetailsModal({
  open,
  onClose,
  reservation,
}: ReservationDetailsModalProps) {
  if (!reservation) return null;
  const { user, type, item }: { user: any; type: ProductTypeEnum; item: any } =
    reservation;
  console.log("🚀 ~ ReservationDetailsModal ~ type:", type);
  console.log("🚀 ~ ReservationDetailsModal ~ item:", item);
  console.log("🚀 ~ ReservationDetailsModal ~ user:", user);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Reservation Details</DialogTitle>
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </Button>
          </DialogClose>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-1">User Info</h3>
            <div className="text-sm text-gray-700">Name: {user?.userName}</div>
            <div className="text-sm text-gray-700">Phone: {user?.phone}</div>
            <div className="text-sm text-gray-700">
              User ID: {user?._id || user?.id}
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-1">Item Info</h3>
            {type === ProductTypeEnum.CAR && item && (
              <div className="space-y-1 text-sm text-gray-700">
                <div>Product ID: {item._id || item.id}</div>
                <div>Brand: {item.brand?.name}</div>
                <div>Model: {item.model}</div>
                <div>Year: {item.year}</div>
                <div>Price: {item.price}</div>
                <div>Body Type: {item.bodyType?.name}</div>
                <div>Fuel Type: {item.fuelType?.name}</div>
                <div>Transmission: {item.transmission?.name}</div>
                <div>Engine: {item.engine}</div>
                <div>Seating: {item.seating}</div>
                {item.image && (
                  <img
                    src={item.image}
                    alt="Car"
                    className="w-50 h-40 object-cover rounded"
                  />
                )}
              </div>
            )}
            {type === ProductTypeEnum.USED_CAR && item && (
              <div className="space-y-1 text-sm text-gray-700">
                <div>Product ID: {item._id || item.id}</div>
                <div>Brand: {item.brand}</div>
                <div>Model: {item.model}</div>
                <div>Year: {item.year}</div>
                <div>Price: {item.price}</div>
                <div>Body Type: {item.bodyType}</div>
                <div>Fuel Type: {item.fuelType}</div>
                <div>Transmission: {item.transmission}</div>
                <div>Engine: {item.engine}</div>
                <div>Seating: {item.seating}</div>
                {item.image && (
                  <img
                    src={item.image}
                    alt="Used Car"
                    className="w-50 h-40 object-cover rounded"
                  />
                )}
              </div>
            )}
            {type === ProductTypeEnum.SPARE_PART && item && (
              <div className="space-y-1 text-sm text-gray-700">
                <div>Product ID: {item._id || item.id}</div>
                <div>Name: {item.name}</div>
                <div>Brand: {item.brand}</div>
                <div>Category: {item.category}</div>
                <div>Price: {item.price}</div>
                <div>Warranty: {item.warranty}</div>
                <div>Part Number: {item.partNumber}</div>
                {item.image && (
                  <img
                    src={item.image}
                    alt="Spare Part"
                    className="w-50 h-40 object-cover rounded"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
