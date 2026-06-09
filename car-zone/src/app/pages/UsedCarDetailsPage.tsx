import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "../components/ui/dialog";
import {
  useCreateReservation,
  useUserReservations,
} from "../hooks/useUserReservations";
import { ProductTypeEnum } from "../../common/productType.enum";
import { useParams, Link, useLocation } from "react-router-dom";
import { ICar } from "../data/cars";
import { ArrowLeft, Check } from "lucide-react";
import { useUsedCarDetails, useUsedCars } from "../hooks/useUsedCars";
import { useAuth } from "../hooks/useAuth";
import { Spinner } from "../components/Spinner";
import { toast } from "sonner";
import { ReservationStatusEnum } from "../../common/reservationStatus.enum";
import { IUsedCar } from "../data/usedCars";

export function UsedCarDetailsPage() {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const location = useLocation();
  console.log("🚀 ~ UsedCarDetailsPage ~ location:", location);
  console.log(
    "🚀 ~ UsedCarDetailsPage ~ location.state:",
    location.state?.from?.includes("used-cars"),
  );
  const [reservationDialogOpen, setReservationDialogOpen] = useState(false);
  const [reservationNote, setReservationNote] = useState("");
  const { isAuthenticated } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [selectedImage, setSelectedImage] = useState(0);
  const [compareCars, setCompareCars] = useState<ICar[]>([]);
  const { data: allUsedCarsData } = useUsedCars();
  const usedCarsData = allUsedCarsData?.data || [];
  const { data: usedCarDetailsData, isLoading: isUsedCarDetailsLoading } =
    useUsedCarDetails(id);
  console.log(
    "🚀 ~ UsedCarDetailsPage ~ usedCarDetailsData:",
    usedCarDetailsData,
  );
  const createReservation = useCreateReservation();
  const [userReservationsParams, setUserReservationsParams] = useState<
    { typeId: string } | undefined
  >(undefined);
  const { data: userReservations } = useUserReservations(
    userReservationsParams,
  );

  useEffect(() => {
    if (usedCarDetailsData) {
      setUserReservationsParams({ typeId: usedCarDetailsData.id });
    }
  }, [usedCarDetailsData]);

  useEffect(() => {
    const saved = localStorage.getItem("compareCars");
    if (saved) {
      setCompareCars(JSON.parse(saved));
    }
  }, []);

  if (isUsedCarDetailsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Spinner />
      </div>
    );
  }

  if (!usedCarDetailsData && !isUsedCarDetailsLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl text-black mb-4">Used Car Not Found</h1>
          <Link
            to="/browse-used"
            className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors inline-block"
          >
            Browse Used Cars
          </Link>
        </div>
      </div>
    );
  }

  const images = usedCarDetailsData.images?.length
    ? usedCarDetailsData.images
    : [usedCarDetailsData.image];
  const isInCompare = compareCars.some((c) => c.id === usedCarDetailsData.id);

  const handleAddToCompare = () => {
    if (compareCars.length >= 4) {
      alert("You can compare up to 4 cars at a time");
      return;
    }
    if (isInCompare) {
      return;
    }
    const newCompareCars = [...compareCars, usedCarDetailsData];
    setCompareCars(newCompareCars);
    localStorage.setItem("compareCars", JSON.stringify(newCompareCars));
  };

  const handleMakeReservation = () => {
    const alreadyReserved = userReservations?.some(
      (r) =>
        r.status === ReservationStatusEnum.PENDING ||
        r.status === ReservationStatusEnum.CONFIRMED,
    );
    if (alreadyReserved) {
      setShowConfirmDialog(true);
    } else {
      setReservationDialogOpen(true);
    }
  };

  const handleConfirmReservation = () => {
    setShowConfirmDialog(false);
    setReservationDialogOpen(true);
  };
  const handleCancelReservation = () => {
    setShowConfirmDialog(false);
  };
  const handleReservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createReservation.mutate({
      type: ProductTypeEnum.USED_CAR,
      typeId: usedCarDetailsData.id,
      note: reservationNote,
    });
    setReservationDialogOpen(false);
    setReservationNote("");
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Link
          to="/used-cars"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-black transition-colors mb-6"
        >
          <ArrowLeft size={20} />
          Back to Browse
        </Link>
        <div className="grid grid-cols-2 gap-12">
          <div>
            <div className="mb-4">
              <img
                src={images[selectedImage]}
                alt={`${usedCarDetailsData.brand} ${usedCarDetailsData.model}`}
                className="w-full h-[500px] object-cover rounded-lg"
              />
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index
                        ? "border-black"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${usedCarDetailsData.brand} ${usedCarDetailsData.model} view ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <div className="mb-6">
              <h1 className="text-5xl text-black mb-2">
                {usedCarDetailsData.brand} {usedCarDetailsData.model}
              </h1>
              <p className="text-xl text-gray-600">{usedCarDetailsData.year}</p>
            </div>
            <div className="mb-8">
              <p className="text-5xl text-black">
                ${usedCarDetailsData.price.toLocaleString()}
              </p>
            </div>
            <div className="mb-8">
              <p className="text-gray-700 leading-relaxed">
                {usedCarDetailsData.description}
              </p>
            </div>
            <div className="mb-8">
              <h2 className="text-2xl text-black mb-4">Specifications</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Body Type</p>
                  <p className="text-lg text-black">
                    {usedCarDetailsData.bodyType}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Engine</p>
                  <p className="text-lg text-black">
                    {usedCarDetailsData.engine}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Fuel Type</p>
                  <p className="text-lg text-black">
                    {usedCarDetailsData.fuelType}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Mileage</p>
                  <p className="text-lg text-black">
                    {usedCarDetailsData.mileage}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Transmission</p>
                  <p className="text-lg text-black">
                    {usedCarDetailsData.transmission}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Seating</p>
                  <p className="text-lg text-black">
                    {usedCarDetailsData.seating} seats
                  </p>
                </div>
              </div>
            </div>
            <div className="mb-8">
              <h2 className="text-2xl text-black mb-4">Key Features</h2>
              <div className="grid grid-cols-2 gap-3">
                {usedCarDetailsData.features.map(
                  (feature: string, index: number) => (
                    <div key={index} className="flex items-start gap-2">
                      <Check
                        size={20}
                        className="text-black mt-0.5 flex-shrink-0"
                      />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ),
                )}
              </div>
            </div>
            <div className="space-y-3">
              {location.state?.from?.includes("used-cars") && (
                <>
                  {isAuthenticated && (
                    <>
                      <button
                        onClick={handleMakeReservation}
                        className="w-full py-4 rounded-lg border-2 bg-blue-600 text-white border-blue-700 hover:bg-blue-700 transition-colors mb-2"
                      >
                        Make Reservation
                      </button>
                      <Dialog
                        open={showConfirmDialog}
                        onOpenChange={setShowConfirmDialog}
                      >
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>Already Reserved</DialogTitle>
                            <DialogClose asChild>
                              {/* Close button here if needed */}
                            </DialogClose>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p className="text-gray-700">
                              You have already reserved this used car and the
                              status is{" "}
                              {userReservations
                                ?.map((r) => r.status)
                                .filter(
                                  (status, idx, arr) =>
                                    arr.indexOf(status) === idx,
                                )
                                .join(", ") || "Unknown"}
                              . Do you want to reserve again?
                            </p>
                            <div className="flex gap-4 justify-end">
                              <button
                                onClick={handleCancelReservation}
                                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={handleConfirmReservation}
                                className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
                              >
                                Confirm
                              </button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Dialog
                        open={reservationDialogOpen}
                        onOpenChange={setReservationDialogOpen}
                      >
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>Make a Reservation</DialogTitle>
                            <DialogClose asChild>
                              {/* Close button here if needed */}
                            </DialogClose>
                          </DialogHeader>
                          <form
                            onSubmit={handleReservationSubmit}
                            className="space-y-4"
                          >
                            <label className="block">
                              <span className="text-gray-700">
                                Note (optional):
                              </span>
                              <textarea
                                className="mt-1 block w-full border rounded p-2"
                                value={reservationNote}
                                onChange={(e) =>
                                  setReservationNote(e.target.value)
                                }
                                rows={3}
                                placeholder="Add a note to your reservation..."
                              />
                            </label>
                            <button
                              type="submit"
                              className="w-full py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
                              disabled={createReservation.isPending}
                            >
                              {createReservation.isPending
                                ? "Submitting..."
                                : "Submit Reservation"}
                            </button>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </>
                  )}
                  <button
                    onClick={handleAddToCompare}
                    disabled={isInCompare}
                    className={`w-full py-4 rounded-lg border-2 transition-colors ${
                      isInCompare
                        ? "bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed"
                        : "bg-white text-black border-black hover:bg-black hover:text-white"
                    }`}
                  >
                    {isInCompare ? "Added to Comparison" : "Add to Compare"}
                  </button>
                  {isInCompare && (
                    <Link
                      to="/compare"
                      className="block w-full bg-gray-900 text-white py-4 rounded-lg hover:bg-gray-800 transition-colors text-center"
                    >
                      View Comparison
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        <div className="mt-16">
          <h2 className="text-3xl text-black mb-6">Similar Used Vehicles</h2>
          <div className="grid grid-cols-3 gap-6">
            {usedCarsData
              .filter(
                (car: IUsedCar) =>
                  car.id !== usedCarDetailsData.id &&
                  (car.bodyType === usedCarDetailsData.bodyType ||
                    car.brand === usedCarDetailsData.brand),
              )
              .slice(0, 3)
              .map((similarCar: IUsedCar) => (
                <Link
                  key={similarCar.id}
                  to={`/used-cars/${similarCar.id}`}
                  className="group"
                  state={{ from: location.pathname }}
                >
                  <div className="bg-white rounded-lg overflow-hidden border border-gray-200 transition-all hover:shadow-lg">
                    <div className="aspect-[4/3] overflow-hidden bg-gray-100">
                      <img
                        src={similarCar.image}
                        alt={`${similarCar.brand} ${similarCar.model}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="text-xl text-black mb-1">
                        {similarCar.brand} {similarCar.model}
                      </h3>
                      <p className="text-gray-600 mb-2">{similarCar.year}</p>
                      <p className="text-2xl text-black">
                        ${similarCar.price.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
