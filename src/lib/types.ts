export type UserRole = "admin" | "seller" | "buyer";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  isBlocked?: boolean;
  bio?: string;
  phone?: string;
  createdAt?: string;
  wishlist?: string[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  description?: string;
  productCount?: number;
}

export interface Product {
  _id: string;
  name: string;
  seller: string;
  sellerName?: string;
  sellerInfo?: { _id: string; name: string; image?: string; bio?: string; role?: string } | null;
  category: string;
  categoryName: string;
  shortDescription: string;
  description?: string;
  thumbnail: string;
  previews: string[];
  price: number;
  discountPrice: number | null;
  tags: string[];
  fileType: string;
  fileSize: string;
  status?: "pending" | "approved" | "rejected" | "archived";
  rejectionReason?: string;
  totalSales: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt?: string;
  isWishlisted?: boolean;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore?: boolean;
}

export interface ProductListResponse {
  success: boolean;
  products: Product[];
  pagination: Pagination;
}

export interface Review {
  _id: string;
  product: string;
  reviewer: string;
  reviewerName: string;
  productName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
  isRemoved?: boolean;
  removalReason?: string;
  viewerOwns?: boolean;
  productInfo?: { _id: string; name: string; thumbnail: string };
}

export interface OrderItem {
  _id: string;
  product: string;
  seller: string;
  title: string;
  thumbnail: string;
  price: number;
  discountPrice: number | null;
  quantity: number;
  gross: number;
  commission: number;
  net: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  buyer: string | { _id: string; name: string; email: string; image?: string; role?: string };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "cancelled";
  payment: {
    gateway: string;
    paymentIntentId?: string;
    transactionId?: string;
    status: "unpaid" | "paid" | "failed" | "refunded";
    paidAt?: string | null;
    cardBrand?: string;
    last4?: string;
  };
  createdAt: string;
}

export interface SellerApplication {
  _id: string;
  user: string | { _id: string; name: string; email: string; image?: string; role?: string; createdAt?: string };
  storeName: string;
  storeDescription: string;
  contactPhone?: string;
  website?: string;
  status: "pending" | "approved" | "rejected";
  reviewNote?: string;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  isBlocked: boolean;
  createdAt: string;
  bio?: string;
  phone?: string;
}

