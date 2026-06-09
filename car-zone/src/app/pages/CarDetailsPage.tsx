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
import { ArrowLeft, Check, Phone, Calendar } from "lucide-react";
import { useCarDetails, useAllCars } from "../hooks/useCars";
import { useAuth } from "../hooks/useAuth";
import { Spinner } from "../components/Spinner";
import { toast } from "sonner";
import { ReservationStatusEnum } from "../../common/reservationStatus.enum";

export function CarDetailsPage() {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const location = useLocation();
  console.log("🚀 ~ CarDetailsPage ~ location:", location);
  const [reservationDialogOpen, setReservationDialogOpen] = useState(false);
  const [reservationNote, setReservationNote] = useState("");
  const { isAuthenticated, user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [selectedImage, setSelectedImage] = useState(0);
  const [compareCars, setCompareCars] = useState<ICar[]>([]);
  const { data: allCarsData } = useAllCars();
  const carsData = allCarsData?.data || [];
  const { data: carDetailsData, isLoading: isCarDetailsLoading } =
    useCarDetails(id);
  const createReservation = useCreateReservation();
  // Fetch userReservations only after carDetailsData is loaded
  const [userReservationsParams, setUserReservationsParams] = useState<null | {
    typeId: string;
  }>(null);

  const { data: userReservations } = useUserReservations(
    userReservationsParams ?? undefined,
    { enabled: !!userReservationsParams },
  );
  useEffect(() => {
    if (carDetailsData) {
      setUserReservationsParams({ typeId: carDetailsData.id });
    }
  }, [carDetailsData]);

  useEffect(() => {
    const saved = localStorage.getItem("compareCars");
    if (saved) {
      setCompareCars(JSON.parse(saved));
    }
  }, []);

  if (isCarDetailsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Spinner />
      </div>
    );
  }

  if (!carDetailsData && !isCarDetailsLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl text-black mb-4">Car Not Found</h1>
          <Link
            to="/browse"
            className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors inline-block"
          >
            Browse Cars
          </Link>
        </div>
      </div>
    );
  }

  const images = carDetailsData.images?.length
    ? carDetailsData.images
    : [carDetailsData.image];
  const isInCompare = compareCars.some((c) => c.id === carDetailsData.id);

  const handleAddToCompare = () => {
    if (compareCars.length >= 4) {
      alert("You can compare up to 4 cars at a time");
      return;
    }

    if (isInCompare) {
      return;
    }

    const newCompareCars = [...compareCars, carDetailsData];
    setCompareCars(newCompareCars);
    localStorage.setItem("compareCars", JSON.stringify(newCompareCars));
  };

  // Reservation handler

  const handleMakeReservation = () => {
    // Check if user has already reserved this car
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
      type: ProductTypeEnum.CAR,
      typeId: carDetailsData.id,
      note: reservationNote,
    });
    setReservationDialogOpen(false);
    setReservationNote("");
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Back Button */}
        <Link
          to={location.state?.from || "/browse"}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-black transition-colors mb-6"
        >
          <ArrowLeft size={20} />
          Back to Browse
        </Link>

        <div className="grid grid-cols-2 gap-12">
          {/* Left Column - Images */}
          <div>
            <div className="mb-4">
              <img
                src={images[selectedImage]}
                alt={`${carDetailsData.brand} ${carDetailsData.model}`}
                className="w-full h-[500px] object-cover rounded-lg"
              />
            </div>

            {/* Thumbnail Gallery */}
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
                      alt={`${carDetailsData.brand.name} ${carDetailsData.model} view ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Details */}
          <div>
            <div className="mb-6">
              <h1 className="text-5xl text-black mb-2">
                {carDetailsData.brand.name} {carDetailsData.model}
              </h1>
              <p className="text-xl text-gray-600">{carDetailsData.year}</p>
            </div>

            <div className="mb-8">
              <p className="text-5xl text-black">
                ${carDetailsData.price.toLocaleString()}
              </p>
            </div>

            <div className="mb-8">
              <p className="text-gray-700 leading-relaxed">
                {carDetailsData.description}
              </p>
            </div>

            {/* Specifications */}
            <div className="mb-8">
              <h2 className="text-2xl text-black mb-4">Specifications</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Body Type</p>
                  <p className="text-lg text-black">
                    {carDetailsData.bodyType.name}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Engine</p>
                  <p className="text-lg text-black">{carDetailsData.engine}</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Fuel Type</p>
                  <p className="text-lg text-black">
                    {carDetailsData.fuelType.name}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Mileage</p>
                  <p className="text-lg text-black">{carDetailsData.mileage}</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Transmission</p>
                  <p className="text-lg text-black">
                    {carDetailsData.transmission.name}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Seating</p>
                  <p className="text-lg text-black">
                    {carDetailsData.seating} seats
                  </p>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="mb-8">
              <h2 className="text-2xl text-black mb-4">Key Features</h2>
              <div className="grid grid-cols-2 gap-3">
                {carDetailsData.features.map(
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

            {/* Action Buttons */}
            <div className="space-y-3">
              {(location.state?.from.includes("browse") ||
                location.state?.from.includes("newCars")) && (
                <>
                  {isAuthenticated && (
                    <>
                      <button
                        onClick={handleMakeReservation}
                        className="w-full py-4 rounded-lg border-2 bg-blue-600 text-white border-blue-700 hover:bg-blue-700 transition-colors mb-2"
                      >
                        Make Reservation
                      </button>
                      {/* Confirmation Dialog */}
                      <Dialog
                        open={showConfirmDialog}
                        onOpenChange={setShowConfirmDialog}
                      >
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>Already Reserved</DialogTitle>
                            <DialogClose asChild>
                              {/* <button
                                className="absolute right-2 top-2"
                                onClick={handleCancelReservation}
                              ></button> */}
                            </DialogClose>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p className="text-gray-700">
                              You have already reserved this car and the status
                              is{" "}
                              {userReservations
                                ?.map((r) => r.status)
                                .filter(
                                  (status, idx, arr) =>
                                    arr.indexOf(status) === idx,
                                ) // unique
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
                              {/* <button
                            className="absolute right-2 top-2"
                            onClick={() => setReservationDialogOpen(false)}
                          >
                            ×
                          </button> */}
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

                  {/* <div className="grid grid-cols-2 gap-3">
                <button className="bg-black text-white py-4 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2">
                  <Calendar size={20} />
                  Schedule Test Drive
                </button>
                <button className="bg-black text-white py-4 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2">
                  <Phone size={20} />
                  Contact Dealer
                </button>
              </div> */}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Similar Cars */}
        <div className="mt-16">
          <h2 className="text-3xl text-black mb-6">Similar Vehicles</h2>
          <div className="grid grid-cols-3 gap-6">
            {carsData
              .filter(
                (car: ICar) =>
                  car.id !== carDetailsData.id &&
                  (car.bodyType.name === carDetailsData.bodyType.name ||
                    car.brand.name === carDetailsData.brand.name),
              )
              .slice(0, 3)
              .map((similarCar: ICar) => (
                <Link
                  key={similarCar.id}
                  to={`/car/${similarCar.id}`}
                  className="group"
                  state={{ from: location.pathname }}
                >
                  <div className="bg-white rounded-lg overflow-hidden border border-gray-200 transition-all hover:shadow-lg">
                    <div className="aspect-[4/3] overflow-hidden bg-gray-100">
                      <img
                        src={similarCar.image}
                        alt={`${similarCar.brand.name} ${similarCar.model}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="text-xl text-black mb-1">
                        {similarCar.brand.name} {similarCar.model}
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
