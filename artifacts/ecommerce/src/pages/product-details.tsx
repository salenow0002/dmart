import { useParams } from "wouter";
import { useGetProduct } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { useAppAddToCart } from "@/hooks/use-ecommerce";
import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { useUIStore } from "@/store/use-ui-store";
import { useState } from "react";
import { Star, Truck, Shield, ArrowLeft, Minus, Plus } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading } = useGetProduct(Number(id), { request: { headers: getAuthHeaders() } });
  const addToCart = useAppAddToCart();
  const { openCart } = useUIStore();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart.mutate({ data: { productId: product.id, quantity } }, {
      onSuccess: () => openCart()
    });
  };

  // Unsplash fallback images
  const images = product?.images?.length ? product.images : [
    product?.imageUrl || `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80`,
    `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80`,
    `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80`
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <CartDrawer />
      
      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Shop
          </Link>

          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-12">
              <div className="aspect-square bg-muted rounded-3xl animate-pulse" />
              <div className="space-y-6 pt-8">
                <div className="h-10 bg-muted rounded w-3/4 animate-pulse" />
                <div className="h-6 bg-muted rounded w-1/4 animate-pulse" />
                <div className="h-32 bg-muted rounded w-full animate-pulse" />
              </div>
            </div>
          ) : !product ? (
            <div className="py-20 text-center">
              <h2 className="text-2xl font-bold">Product not found</h2>
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
              {/* Image Gallery */}
              <div className="flex flex-col-reverse sm:flex-row gap-4">
                <div className="flex sm:flex-col gap-4 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0">
                  {images.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-primary ring-2 ring-primary/20' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <motion.div 
                  layoutId="main-image"
                  className="flex-1 aspect-square rounded-3xl bg-muted/30 overflow-hidden border border-border/50"
                >
                  <img src={images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
                </motion.div>
              </div>

              {/* Product Info */}
              <div className="flex flex-col pt-4 sm:pt-10">
                <div className="mb-6">
                  {product.categoryName && (
                    <span className="text-primary font-medium tracking-wide uppercase text-xs mb-3 block">
                      {product.categoryName}
                    </span>
                  )}
                  <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-[1.1] mb-4">
                    {product.name}
                  </h1>
                  <div className="flex items-center gap-4">
                    <span className="text-3xl font-display font-bold">{formatCurrency(product.price)}</span>
                    {product.originalPrice && (
                      <span className="text-xl text-muted-foreground line-through decoration-muted-foreground/50">{formatCurrency(product.originalPrice)}</span>
                    )}
                    {product.stock > 0 ? (
                      <span className="ml-auto px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">In Stock ({product.stock})</span>
                    ) : (
                      <span className="ml-auto px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">Out of Stock</span>
                    )}
                  </div>
                </div>

                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  {product.description || "A highly detailed description of this premium product. Engineered for perfection and crafted with the finest materials to ensure longevity and ultimate satisfaction."}
                </p>

                <div className="h-px w-full bg-border/60 mb-8" />

                <div className="flex flex-col sm:flex-row gap-4 mb-10">
                  <div className="flex items-center border-2 border-border rounded-xl bg-background h-14 w-full sm:w-36">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="flex-1 flex justify-center hover:text-primary transition-colors"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <span className="w-10 text-center font-bold text-lg">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="flex-1 flex justify-center hover:text-primary transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <button 
                    onClick={handleAddToCart}
                    disabled={addToCart.isPending || product.stock === 0}
                    className="flex-1 h-14 rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-200"
                  >
                    {addToCart.isPending ? "Adding..." : "Add to Cart"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-auto p-6 bg-muted/40 rounded-2xl border border-border/50">
                  <div className="flex gap-3">
                    <Truck className="w-6 h-6 text-primary shrink-0" />
                    <div>
                      <h4 className="font-semibold text-sm">Free Shipping</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">On orders over $100</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Shield className="w-6 h-6 text-primary shrink-0" />
                    <div>
                      <h4 className="font-semibold text-sm">2 Year Warranty</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">Full coverage included</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
