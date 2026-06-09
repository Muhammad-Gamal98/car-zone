import { useParams } from "react-router-dom";
import { CarDetailsPage } from "./CarDetailsPage";
import { UsedCarDetailsPage } from "./UsedCarDetailsPage";
import { SparePartDetailsPage } from "./SparePartDetailsPage";
import { NotFoundPage } from "./NotFoundPage";
import { ProductTypeEnum } from "../../common/productType.enum";

export function ReservationDetailsPage() {
  const { type, id } = useParams();

  if (type === ProductTypeEnum.CAR) return <CarDetailsPage />;
  if (type === ProductTypeEnum.USED_CAR) return <UsedCarDetailsPage />;
  if (type === ProductTypeEnum.SPARE_PART) return <SparePartDetailsPage />;

  return <NotFoundPage />;
}
