import type { orderStatusEnum } from "./schema/order";
import type { productStatusEnum } from "./schema/products";

export type OrderStatus = (typeof orderStatusEnum.enumValues)[number];
export type ProductStatus = (typeof productStatusEnum.enumValues)[number];
