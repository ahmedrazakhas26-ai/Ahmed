
import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import AiAssistant from './components/AiAssistant';
import { Product, CartItem, View } from './types';
import { PRODUCTS } from './constants';
import { getSmartSearch } from './services/geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<View>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>(PRODUCTS);
  const [isSearching, setIsSearching] = useState(false);

  // Cart operations
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, qty: number) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity: qty } : item));
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setDisplayedProducts(PRODUCTS);
      return;
    }
    
    setIsSearching(true);
    setView('shop');
    const results = await getSmartSearch(query);
    setDisplayedProducts(results);
    setIsSearching(false);
  };

  const featuredProducts = PRODUCTS.filter(p => p.featured);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-16">
      <Navbar 
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        onNavigate={(v) => { setView(v); setDisplayedProducts(PRODUCTS); }}
        onToggleCart={() => setIsCartOpen(!isCartOpen)}
        onSearch={handleSearch}
      />

      <main className="flex-grow">
        {view === 'home' && (
          <div className="space-y-16 pb-20">
            {/* Hero Section */}
            <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 z-0">
                <img 
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=2000" 
                  className="w-full h-full object-cover opacity-60"
                  alt="Hero Background"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-white via-transparent to-transparent"></div>
              </div>
              <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left w-full">
                <div className="max-w-2xl">
                  <span className="text-indigo-600 font-bold uppercase tracking-[0.3em] text-sm mb-4 block">Summer Collection 2024</span>
                  <h1 className="text-5xl md:text-7xl font-bold text-gray-900 leading-tight mb-6">
                    Redefining Modern <br/><span className="italic">Luxury</span> Living.
                  </h1>
                  <p className="text-xl text-gray-600 mb-10 max-w-lg">
                    Discover a curated selection of premium lifestyle essentials designed to elevate your everyday experience.
                  </p>
                  <div className="flex space-x-4">
                    <button 
                      onClick={() => setView('shop')}
                      className="px-8 py-4 bg-gray-900 text-white font-bold rounded-xl hover:bg-indigo-600 transition shadow-lg"
                    >
                      Shop Collection
                    </button>
                    <button className="px-8 py-4 bg-white text-gray-900 font-bold rounded-xl border border-gray-200 hover:border-indigo-600 transition">
                      View Lookbook
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Categories */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">Featured Products</h2>
                  <p className="text-gray-500 mt-2">Our most loved pieces this season.</p>
                </div>
                <button onClick={() => setView('shop')} className="text-indigo-600 font-bold border-b-2 border-indigo-600 pb-1">View All</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredProducts.map(p => (
                  <ProductCard 
                    key={p.id} 
                    product={p} 
                    onAddToCart={addToCart} 
                    onClick={handleProductClick}
                  />
                ))}
              </div>
            </section>

            {/* AI Experience Promo */}
            <section className="bg-indigo-600 py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
                <h2 className="text-4xl font-bold mb-4">Ask Lumina Anything</h2>
                <p className="text-indigo-100 text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
                  Can't decide? Use our AI-powered style assistant to find exactly what you need. Just click the bubble below and start chatting.
                </p>
                <div className="flex justify-center space-x-12 opacity-80 text-sm font-medium uppercase tracking-[0.2em]">
                  <span>AI Recommendations</span>
                  <span>Personal Styling</span>
                  <span>Fast Search</span>
                </div>
              </div>
            </section>
          </div>
        )}

        {view === 'shop' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-12">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">Our Collection</h1>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
                  {['All', 'Accessories', 'Electronics', 'Beauty', 'Lifestyle', 'Home'].map(cat => (
                    <button 
                      key={cat}
                      className="px-6 py-2 rounded-full border border-gray-200 hover:bg-indigo-600 hover:text-white transition whitespace-nowrap text-sm font-medium"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <p className="text-gray-500 text-sm">{displayedProducts.length} items found</p>
              </div>
            </div>

            {isSearching ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                <p className="text-gray-600 italic">AI is scanning our inventory for you...</p>
              </div>
            ) : displayedProducts.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-xl text-gray-500">No products found matching your search.</p>
                <button onClick={() => setDisplayedProducts(PRODUCTS)} className="mt-4 text-indigo-600 font-bold">Clear Filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {displayedProducts.map(p => (
                  <ProductCard 
                    key={p.id} 
                    product={p} 
                    onAddToCart={addToCart} 
                    onClick={handleProductClick}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {view === 'product-detail' && selectedProduct && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <button 
              onClick={() => setView('shop')}
              className="mb-8 flex items-center text-gray-500 hover:text-indigo-600 transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Shop
            </button>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="rounded-2xl overflow-hidden shadow-xl">
                <img 
                  src={selectedProduct.image} 
                  alt={selectedProduct.name} 
                  className="w-full h-full object-cover aspect-square"
                />
              </div>
              <div className="flex flex-col justify-center">
                <p className="text-indigo-600 font-bold uppercase tracking-widest text-sm mb-2">{selectedProduct.category}</p>
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">{selectedProduct.name}</h1>
                <div className="flex items-center space-x-4 mb-8">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${i < Math.floor(selectedProduct.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                    <span className="ml-2 text-sm text-gray-500 font-medium">({selectedProduct.rating} / 5.0)</span>
                  </div>
                </div>
                <p className="text-lg text-gray-600 mb-8 leading-relaxed">{selectedProduct.description}</p>
                <div className="text-4xl font-bold text-gray-900 mb-10">${selectedProduct.price.toFixed(2)}</div>
                
                <div className="space-y-4">
                  <button 
                    onClick={() => addToCart(selectedProduct)}
                    className="w-full py-5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-lg flex items-center justify-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 11-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    Add to Bag
                  </button>
                  <button className="w-full py-5 bg-white text-gray-900 border border-gray-200 font-bold rounded-xl hover:bg-gray-50 transition">
                    Save for Later
                  </button>
                </div>

                <div className="mt-12 grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-100 rounded-xl">
                    <p className="font-bold text-gray-900 text-sm">Free Delivery</p>
                    <p className="text-xs text-gray-500 mt-1">Orders over $100</p>
                  </div>
                  <div className="p-4 bg-gray-100 rounded-xl">
                    <p className="font-bold text-gray-900 text-sm">30-Day Returns</p>
                    <p className="text-xs text-gray-500 mt-1">No questions asked</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <span className="brand-font text-2xl font-bold text-indigo-600">LUMINA LUXE</span>
              <p className="mt-4 text-gray-500 max-w-sm">
                Experience the pinnacle of luxury commerce. Curating the world's most elegant essentials for your modern lifestyle.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-4 uppercase tracking-widest text-xs">Navigation</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><button onClick={() => setView('home')} className="hover:text-indigo-600">Home</button></li>
                <li><button onClick={() => setView('shop')} className="hover:text-indigo-600">Shop All</button></li>
                <li><button className="hover:text-indigo-600">Lookbook</button></li>
                <li><button className="hover:text-indigo-600">About Us</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-4 uppercase tracking-widest text-xs">Customer Service</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><button className="hover:text-indigo-600">Shipping Policy</button></li>
                <li><button className="hover:text-indigo-600">Returns & Exchanges</button></li>
                <li><button className="hover:text-indigo-600">FAQ</button></li>
                <li><button className="hover:text-indigo-600">Contact Us</button></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400">
            <p>&copy; 2024 Lumina Luxe Boutique. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <button className="hover:text-indigo-600">Privacy Policy</button>
              <button className="hover:text-indigo-600">Terms of Service</button>
            </div>
          </div>
        </div>
      </footer>

      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        items={cart} 
        onRemove={removeFromCart}
        onUpdateQty={updateQuantity}
      />

      <AiAssistant />
    </div>
  );
};

export default App;
