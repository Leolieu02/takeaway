export interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  allergens: string[];
  sizes?: DishSize[];
  spiceLevels?: SpiceLevel[];
  customizations?: Customization[];
  drinkOptions?: DrinkOption[];
  allowSpecialRequests?: boolean;
  estimatedTime: number; // in minutes
  available: boolean;
}

export interface DishSize {
  id: string;
  name: string;
  priceModifier: number; // additional cost
}

export interface SpiceLevel {
  id: string;
  name: string;
  level: number; // 1-5
}

export interface Customization {
  id: string;
  name: string;
  type: 'remove' | 'add';
  price: number;
  category: string;
}

export interface DrinkOption {
  id: string;
  name: string;
  price: number;
}

// Legacy interface for backward compatibility
export interface Drink {
  id: string;
  name: string;
  price: number;
  size: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  order: number;
}

export interface CartItem {
  dishId: string;
  dish: Dish;
  quantity: number;
  selectedSize?: DishSize;
  selectedSpiceLevel?: SpiceLevel;
  selectedCustomizations: Customization[];
  selectedDrink?: DrinkOption;
  comment?: string;
  totalPrice: number;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  discount: number; // percentage
  validUntil: Date;
  minimumOrder?: number;
  applicableDishes?: string[];
}

export interface Order {
  id: string;
  items: CartItem[];
  totalPrice: number;
  estimatedTime: number;
  orderDate: Date;
  pickupDate?: Date;
  appliedCampaign?: Campaign;
} 