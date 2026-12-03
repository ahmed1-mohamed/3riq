export interface Variant { id: string; size: string; color: string; sku: string; stock: number }
export interface Product {
  id: string; slug: string; name: string; description: string; descriptionAr: string | null;
  category: string; price: number; images: string[]; active: boolean; variants: Variant[];
}
export interface Paged<T> { items: T[]; total: number; page: number; pageSize: number; totalPages: number }
export interface ShippingRate { id: string; governorate: string; price: number }
export interface OrderItem { id: string; productName: string; size: string; color: string; unitPrice: number; quantity: number }
export interface Order {
  id: string; number: number; status: string; paymentMethod: string; paymentStatus: string;
  subtotal: number; shippingFee: number; total: number; createdAt: string;
  customerName: string; phone: string; governorate: string; city: string; address: string; items: OrderItem[];
}
