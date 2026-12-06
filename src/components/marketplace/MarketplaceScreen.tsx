import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { ShoppingBag, Star, Truck, ShieldCheck, Plus, Check } from 'lucide-react';
import { MarketplaceProduct } from '../../types/momi';

export const MarketplaceScreen: React.FC = () => {
  const { products, placeOrder, currentUser } = useMomi();
  const [selectedProduct, setSelectedProduct] = useState<MarketplaceProduct | null>(null);
  const [addressInput, setAddressInput] = useState('House 123, Street 4, DHA Phase 5, Lahore');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleBuy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const success = placeOrder(selectedProduct, addressInput);
    if (success) {
      setOrderPlaced(true);
      setTimeout(() => {
        setOrderPlaced(false);
        setSelectedProduct(null);
      }, 1500);
    }
  };

  return (
    <div className="w-full p-4 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold">MomiGram Commerce</span>
          <h2 className="text-lg font-bold text-zinc-100 mt-1">Creator Marketplace</h2>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-zinc-400 block">PKR Balance</span>
          <span className="text-amber-400 font-bold text-sm">₨ {currentUser.pkrBalance.toLocaleString()}</span>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 gap-3">
        {products.map((prod) => (
          <div 
            key={prod.id}
            onClick={() => setSelectedProduct(prod)}
            className="bg-zinc-900/90 border border-zinc-800 rounded-2xl overflow-hidden shadow-lg cursor-pointer flex flex-col group"
          >
            <div className="relative aspect-square bg-zinc-950 overflow-hidden">
              <img src={prod.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              {prod.discountBadge && (
                <span className="absolute top-2 left-2 bg-rose-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow">
                  {prod.discountBadge}
                </span>
              )}
            </div>
            <div className="p-3 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-zinc-400 block truncate">{prod.merchantName}</span>
                <h3 className="font-bold text-xs text-zinc-100 line-clamp-1 mb-1">{prod.title}</h3>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-emerald-400 font-bold text-xs">₨ {prod.pricePkr.toLocaleString()}</span>
                <span className="text-[10px] text-amber-300 flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-300" /> {prod.rating}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/9org bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl p-5 overflow-y-auto max-h-[85vh]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-white">Product Checkout</h3>
              <button onClick={() => setSelectedProduct(null)} className="text-zinc-400 hover:text-white">✕</button>
            </div>

            <div className="aspect-video rounded-2xl overflow-hidden mb-3 bg-zinc-950">
              <img src={selectedProduct.images[0]} alt="" className="w-full h-full object-cover" />
            </div>

            <h4 className="font-bold text-sm text-zinc-100 mb-1">{selectedProduct.title}</h4>
            <p className="text-xs text-zinc-300 mb-3">{selectedProduct.description}</p>

            <div className="flex items-center justify-between bg-zinc-950 p-3 rounded-2xl mb-4">
              <span className="text-xs text-zinc-400">Total Price</span>
              <span className="text-emerald-400 font-extrabold text-sm">₨ {selectedProduct.pricePkr.toLocaleString()}</span>
            </div>

            <form onSubmit={handleBuy} className="space-y-3">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Shipping Address (Pakistan)</label>
                <input 
                  type="text"
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button 
                type="submit"
                disabled={orderPlaced}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-2"
              >
                {orderPlaced ? <><Check className="w-4 h-4" /> Order Placed Successfully!</> : 'Place Order Now 🛍️'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
