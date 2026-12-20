export type StoreSection = 'clothing' | 'footwear' | 'grocery' | 'other';

export type CategoryId =
  | 'All'
  | 'Shirts'
  | 'T-Shirts'
  | 'Jeans'
  | 'Trousers'
  | 'Ethnic Wear'
  | 'Party Wear'
  | 'Under ₹499'
  | 'Chappal'
  | 'Shoes'
  | 'Grocery'
  | 'Fresh'
  | 'Bags'
  | 'Accessories';

export type ProductCategory = Exclude<CategoryId, 'All' | 'Under ₹499'>;

export type NavTab = 'Home' | 'Categories' | 'Cart' | 'BuyAgain' | 'Account';

export type SizeOption = 'S' | 'M' | 'L' | 'XL';

export type PaymentMethodId = 'upi' | 'card' | 'netbanking' | 'cod';

export type OrderPaymentMethod = PaymentMethodId | 'wallet';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned - Amount added to wallet';

export type CustomerLanguage = 'en' | 'hi' | 'hinglish';

export type ProductAngle = 'front' | 'back' | 'side' | 'closeup' | 'fit';

export interface ProductGalleryImage {
  angle: ProductAngle;
  url: string;
  objectPosition?: string;
  zoom?: number;
  isGenerated?: boolean;
  isFallback?: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  section?: StoreSection;
  trending?: boolean;
  category: ProductCategory;
  tags: CategoryId[];
  keywords?: string[];
  fabric: string;
  fit: string;
  careInstructions?: string[];
  image?: string;
  imageVariant?: 'trousers-khaki' | 'kurta-sage' | 'tee-ivory';
  gallery?: ProductGalleryImage[];
  sizes: SizeOption[];
  stock: number;
  active: boolean;
  description: string;
}

export interface HighlightLook {
  id: string;
  title: string;
  startingPrice: number;
  filterCategory: CategoryId;
  image: string;
  secondaryImage?: string;
  imagePosition?: string;
}

export interface DeliveryAddress {
  id: string;
  label: string;
  area: string;
  fullAddress: string;
  pincode: string;
  etaMins: number;
}

export interface CartItem {
  product: Product;
  size: SizeOption;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  size: SizeOption;
  quantity: number;
  price: number;
}

export interface OrderRecord {
  id: string;
  dateLabel: string;
  customerName: string;
  phone: string;
  pincode: string;
  addressLabel: string;
  items: OrderItemSnapshot[];
  itemsCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  gst: number;
  codFee: number;
  total: number;
  walletUsed?: number;
  paymentMethod: OrderPaymentMethod;
  paymentStatus: 'Paid' | 'COD Pending' | 'Failed';
  status: OrderStatus;
  etaMins: number;
  deliveryOption?: 'normal' | 'express_30';
  isExpressEligible?: boolean;
  orderDate: string;
  orderTime: string;
  orderTimestamp: number;
  order_placed_at: string;
  delivered_at?: string;
  riderName: string;
}

export interface WalletTransaction {
  id: string;
  dateLabel: string;
  orderId: string;
  refId?: string;
  type: 'credit' | 'debit';
  amount: number;
  balanceAfter: number;
  paymentMethod?: 'upi' | 'netbanking';
  note: 'return_refund' | 'checkout_payment' | 'wallet_topup';
}

export interface UserWallet {
  balance: number;
  transactions: WalletTransaction[];
}

export interface CouponCode {
  code: string;
  discountPercent: number;
}

export interface PaymentSettings {
  enabledMethods: Record<PaymentMethodId, boolean>;
  codCharge: number;
  gatewayProvider: 'razorpay' | 'cashfree' | 'phonepe';
}

export interface StoreSettings {
  freeShippingThreshold: number;
  shippingCharge: number;
  gstPercent: number;
  coupons: CouponCode[];
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

export interface CustomerUser {
  phone: string;
  name: string;
  loggedInAt: string;
  preferredLanguage?: CustomerLanguage;
}

export interface AiBotLog {
  id: string;
  timestamp: string;
  orderDate: string;
  orderTime: string;
  customerName: string;
  customerPhone: string;
  language: CustomerLanguage;
  query: string;
  detectedIntent: string;
  reply: string;
  recommendedProductIds: string[];
  recommendedProductNames: string[];
  addedProductNames: string[];
}

export interface SellerZone {
  id: string;
  name: string;
  pincodes: string[];
  sellerName: string;
  whatsapp: string;
}

