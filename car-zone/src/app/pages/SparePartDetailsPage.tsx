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
import { ISparePart } from "../data/spareParts";
import { ArrowLeft, Check, Shield, CheckCircle, XCircle } from "lucide-react";
import { useSparePartDetails, useSpareParts } from "../hooks/useSpareParts";
import { useAuth } from "../hooks/useAuth";
import { Spinner } from "../components/Spinner";
import { toast } from "sonner";
import { ReservationStatusEnum } from "../../common/reservationStatus.enum";

export function SparePartDetailsPage() {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const location = useLocation();
  const [reservationDialogOpen, setReservationDialogOpen] = useState(false);
  const [reservationNote, setReservationNote] = useState("");
  const { isAuthenticated, user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [selectedImage, setSelectedImage] = useState(0);
  const { data: sparePartDetailsData, isLoading: isSparePartDetailsLoading } =
    useSparePartDetails(id);
  const { data: allSparePartsData } = useSpareParts({ limit: 100 });
  const sparePartsData = allSparePartsData?.data || [];
  const createReservation = useCreateReservation();

  const [userReservationsParams, setUserReservationsParams] = useState<null | {
    typeId: string;
  }>(null);

  const { data: userReservations } = useUserReservations(
    userReservationsParams ?? undefined,
    { enabled: !!userReservationsParams },
  );

  useEffect(() => {
    if (sparePartDetailsData) {
      setUserReservationsParams({ typeId: sparePartDetailsData.id });
    }
  }, [sparePartDetailsData]);

  if (isSparePartDetailsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Spinner />
      </div>
    );
  }

  if (!sparePartDetailsData && !isSparePartDetailsLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl text-black mb-4">Spare Part Not Found</h1>
          <Link
            to="/spare-parts"
            className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors inline-block"
          >
            Browse Spare Parts
          </Link>
        </div>
      </div>
    );
  }

  const images = sparePartDetailsData.images?.length
    ? sparePartDetailsData.images
    : [sparePartDetailsData.image];

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case "New":
        return "bg-green-100 text-green-800";
      case "Refurbished":
        return "bg-blue-100 text-blue-800";
      case "Used":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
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
      type: ProductTypeEnum.SPARE_PART,
      typeId: sparePartDetailsData.id,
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
          to="/spare-parts"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-black transition-colors mb-6"
        >
          <ArrowLeft size={20} />
          Back to Spare Parts
        </Link>

        <div className="grid grid-cols-2 gap-12">
          {/* Left Column - Images */}
          <div>
            <div className="mb-4">
              <img
                src={images[selectedImage]}
                alt={sparePartDetailsData.name}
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
                      alt={`${sparePartDetailsData.name} view ${index + 1}`}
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
                {sparePartDetailsData.name}
              </h1>
              <p className="text-xl text-gray-600">
                {sparePartDetailsData.brand}
              </p>
            </div>

            {/* Stock Status */}
            <div className="mb-6 flex items-center gap-3">
              {sparePartDetailsData.inStock ? (
                <>
                  <CheckCircle size={24} className="text-green-600" />
                  <span className="text-lg text-green-600">In Stock</span>
                </>
              ) : (
                <>
                  <XCircle size={24} className="text-red-600" />
                  <span className="text-lg text-red-600">Out of Stock</span>
                </>
              )}
            </div>

            <div className="mb-8">
              <p className="text-5xl text-black">
                ${sparePartDetailsData.price}
              </p>
            </div>

            <div className="mb-8">
              <p className="text-gray-700 leading-relaxed">
                {sparePartDetailsData.description}
              </p>
            </div>

            {/* Specifications */}
            <div className="mb-8">
              <h2 className="text-2xl text-black mb-4">Specifications</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Category</p>
                  <p className="text-lg text-black">
                    {sparePartDetailsData.category}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Part Number</p>
                  <p className="text-lg text-black">
                    {sparePartDetailsData.partNumber}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Condition</p>
                  <p className="text-lg text-black">
                    {sparePartDetailsData.condition}
                  </p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Warranty</p>
                  <p className="text-lg text-black">
                    {sparePartDetailsData.warranty}
                  </p>
                </div>
              </div>
            </div>

            {/* Compatibility */}
            {sparePartDetailsData.compatibility.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl text-black mb-4">Compatibility</h2>
                <div className="grid grid-cols-2 gap-3">
                  {sparePartDetailsData.compatibility.map(
                    (item: string, index: number) => (
                      <div key={index} className="flex items-start gap-2">
                        <Check
                          size={20}
                          className="text-black mt-0.5 flex-shrink-0"
                        />
                        <span className="text-gray-700">{item}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              {location.state?.from.includes("spare-parts") && (
                <>
                  {isAuthenticated && (
                    <>
                      <button
                        onClick={handleMakeReservation}
                        disabled={!sparePartDetailsData.inStock}
                        className={`w-full py-4 rounded-lg border-2 transition-colors ${
                          sparePartDetailsData.inStock
                            ? "bg-blue-600 text-white border-blue-700 hover:bg-blue-700"
                            : "bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed"
                        }`}
                      >
                        {sparePartDetailsData.inStock
                          ? "Make Reservation"
                          : "Out of Stock"}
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
                              You have already reserved this part and the status
                              is{" "}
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
                </>
              )}
            </div>
          </div>
        </div>

        {/* Similar Parts */}
        <div className="mt-16">
          <h2 className="text-3xl text-black mb-6">Similar Parts</h2>
          <div className="grid grid-cols-3 gap-6">
            {sparePartsData
              .filter(
                (part: ISparePart) =>
                  part.id !== sparePartDetailsData.id &&
                  (part.category === sparePartDetailsData.category ||
                    part.brand === sparePartDetailsData.brand),
              )
              .slice(0, 3)
              .map((similarPart: ISparePart) => (
                <Link
                  key={similarPart.id}
                  to={`/spare-part/${similarPart.id}`}
                  className="group"
                  state={{ from: location.pathname }}
                >
                  <div className="bg-white rounded-lg overflow-hidden border border-gray-200 transition-all hover:shadow-lg">
                    <div className="aspect-square overflow-hidden bg-gray-100 relative">
                      <img
                        src={similarPart.image}
                        alt={similarPart.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${getConditionColor(similarPart.condition)}`}
                        >
                          {similarPart.condition}
                        </span>
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg text-black mb-1">
                        {similarPart.name}
                      </h3>
                      <p className="text-gray-600 mb-2">{similarPart.brand}</p>
                      <p className="text-2xl text-black">
                        ${similarPart.price}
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
