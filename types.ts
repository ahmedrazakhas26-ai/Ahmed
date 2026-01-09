
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  rating: number;
  featured?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

export type View = 'home' | 'shop' | 'cart' | 'product-detail';

export interface AppState {
  view: View;
  selectedProduct: Product | null;
  cart: CartItem[];
  searchQuery: string;
  isCartOpen: boolean;
}
