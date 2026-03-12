import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { useAppAddToCart } from "@/hooks/use-ecommerce";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Star, ShoppingCart } from "lucide-react";

function ProductCard({ product, onAdd }: { product: any, onAdd: (id: number) => void }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="group bg-card rounded-2xl border border-border/60 overflow-hidden hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 flex flex-col"
    >
      <Link href={`/product/${product.id}`} className="relative aspect-square overflow-hidden bg-muted/30 block">
        {/* Unsplash stock image fallback if no real URL */}
        <img 
          src={product.imageUrl || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80`} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {product.featured && (
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-primary shadow-sm">
            Featured
          </div>
        )}
      </Link>
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-1 mb-2">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-medium text-muted-foreground">{product.rating || "4.8"}</span>
        </div>
        <Link href={`/product/${product.id}`} className="font-display font-semibold text-lg text-foreground line-clamp-1 hover:text-primary transition-colors">
          {product.name}
        </Link>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-2 mb-4 flex-1">
          {product.description || "Premium quality product designed for modern lifestyle."}
        </p>
        <div className="flex items-center justify-between mt-auto">
          <div className="flex flex-col">
            <span className="font-bold text-lg">{formatCurrency(product.price)}</span>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">{formatCurrency(product.originalPrice)}</span>
            )}
          </div>
          <button 
            onClick={(e) => { e.preventDefault(); onAdd(product.id); }}
            className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function Home() {
  const { data: productsData, isLoading: loadingProducts } = useListProducts({ limit: 8 }, { request: { headers: getAuthHeaders() } });
  const { data: categoriesData } = useListCategories({ request: { headers: getAuthHeaders() } });
  const addToCart = useAppAddToCart();

  return (
    <div className="min-h-screen flex flex-col relative">
      <div 
        className="fixed inset-0 z-[-1] opacity-[0.03] pointer-events-none" 
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/pattern.png)`, backgroundSize: '100px' }}
      />
      <Navbar />
      <CartDrawer />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-24 pb-32 overflow-hidden">
          <div className="absolute inset-0 z-[-1]">
            <img 
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
              alt="Hero background" 
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="max-w-2xl">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-6 border border-primary/20">
                  🌰 100% Natural & Fresh
                </span>
                <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-foreground leading-[1.1] mb-6">
                  Premium <br/><span className="text-gradient">Dry Fruits</span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-lg leading-relaxed">
                  Shop the finest dry fruits, nuts and superfoods — almonds, cashews, pistachios, walnuts and more. Fresh, natural, and delivered to your door.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link href="#products" className="px-8 py-4 rounded-xl bg-primary text-white font-semibold shadow-lg shadow-primary/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-center gap-2">
                    Shop Now <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link href="#categories" className="px-8 py-4 rounded-xl bg-white text-foreground border border-border font-semibold shadow-sm hover:bg-muted transition-all duration-300">
                    Explore Categories
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section id="categories" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-3xl font-display font-bold mb-2">Shop by Category</h2>
                <p className="text-muted-foreground">Find exactly what you're looking for</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {categoriesData?.categories?.map((cat, i) => (
                <Link key={cat.id} href={`/?category_id=${cat.id}`} className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-muted">
                  {/* Category stock photos */}
                  <img 
                    src={cat.imageUrl || `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80`} 
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-6">
                    <h3 className="text-white font-display font-bold text-xl">{cat.name}</h3>
                    <p className="text-white/70 text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                      Explore <ArrowRight className="w-3 h-3" />
                    </p>
                  </div>
                </Link>
              ))}
              {/* Fallback dummy categories if API empty */}
              {!categoriesData?.categories?.length && [1,2,3,4].map(i => (
                <div key={i} className="aspect-[4/5] rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section id="products" className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-12">
              <div>
                <h2 className="text-3xl font-display font-bold mb-2">Trending Now</h2>
                <p className="text-muted-foreground">Our most popular premium items</p>
              </div>
              <Link href="/" className="text-primary font-medium hover:underline hidden sm:block">View all products</Link>
            </div>

            {loadingProducts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1,2,3,4,5,6,7,8].map(i => (
                  <div key={i} className="flex flex-col gap-4">
                    <div className="aspect-square rounded-2xl bg-muted animate-pulse" />
                    <div className="h-4 bg-muted rounded w-2/3 animate-pulse" />
                    <div className="h-4 bg-muted rounded w-1/3 animate-pulse" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8">
                {productsData?.products?.map((product) => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onAdd={(id) => addToCart.mutate({ data: { productId: id, quantity: 1 } })} 
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Newsletter */}
        <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
          <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
            <h2 className="text-4xl font-display font-bold mb-4">Get Exclusive Offers</h2>
            <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">
              Subscribe to get special offers on premium dry fruits, seasonal deals, and healthy living tips.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={e => e.preventDefault()}>
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-1 px-6 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <button className="px-8 py-4 bg-white text-primary font-bold rounded-xl hover:bg-white/90 transition-colors shadow-lg">
                Subscribe
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="bg-foreground text-muted py-12 text-sm">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold text-white mb-4 text-lg font-display">DryFruits Store</h3>
            <p className="text-muted/60 leading-relaxed">Premium natural dry fruits — almonds, cashews, pistachios, walnuts & more. 100% fresh & healthy.</p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Shop</h4>
            <ul className="space-y-2 text-muted/70">
              <li><Link href="/">All Products</Link></li>
              <li><Link href="/">New Arrivals</Link></li>
              <li><Link href="/">Sale</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Support</h4>
            <ul className="space-y-2 text-muted/70">
              <li><Link href="/">FAQ</Link></li>
              <li><Link href="/">Shipping</Link></li>
              <li><Link href="/">Returns</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-muted/70">
              <li><Link href="/">Terms of Service</Link></li>
              <li><Link href="/">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
