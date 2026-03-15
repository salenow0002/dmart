import { useUIStore } from "@/store/use-ui-store";
import { useGetCart } from "@workspace/api-client-react";
import { getAuthHeaders, formatCurrency } from "@/lib/utils";
import { useAppUpdateCartItem, useAppRemoveFromCart } from "@/hooks/use-ecommerce";
import { X, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

export function CartDrawer() {
  const { isCartOpen, closeCart } = useUIStore();
  const { data: cart, isLoading } = useGetCart({ request: { headers: getAuthHeaders() } });
  
  const updateItem = useAppUpdateCartItem();
  const removeItem = useAppRemoveFromCart();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-background border-l border-border shadow-2xl z-[60] flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-border/50">
              <h2 className="text-xl font-display font-semibold flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" />
                Your Cart
              </h2>
              <button 
                onClick={closeCart}
                className="p-2 hover:bg-muted rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {isLoading ? (
                <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
              ) : cart?.items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-60">
                  <ShoppingBag className="w-16 h-16 mb-2" />
                  <p className="text-lg font-medium">Your cart is empty</p>
                  <Button variant="outline" onClick={closeCart}>Continue Shopping</Button>
                </div>
              ) : (
                cart?.items.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4 rounded-2xl bg-muted/50 border border-border/50">
                    <div className="w-20 h-20 rounded-xl bg-white overflow-hidden flex-shrink-0 shadow-sm">
                      {item.productImage ? (
                        <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-secondary flex items-center justify-center text-xs text-muted-foreground">No img</div>
                      )}
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-semibold text-foreground line-clamp-1">{item.productName}</h3>
                        <p className="text-primary font-medium">{formatCurrency(item.price)}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center bg-background rounded-lg border border-border overflow-hidden">
                          <button 
                            disabled={item.quantity <= 1 || updateItem.isPending}
                            onClick={() => updateItem.mutate({ itemId: item.id, data: { quantity: item.quantity - 1 } })}
                            className="p-1.5 hover:bg-muted disabled:opacity-50 transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                          <button 
                            disabled={updateItem.isPending}
                            onClick={() => updateItem.mutate({ itemId: item.id, data: { quantity: item.quantity + 1 } })}
                            className="p-1.5 hover:bg-muted transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button 
                          onClick={() => removeItem.mutate({ itemId: item.id })}
                          className="text-xs text-muted-foreground hover:text-destructive underline underline-offset-2 transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart && cart.items.length > 0 && (
              <div className="p-6 bg-muted/30 border-t border-border/50">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="text-xl font-display font-bold">{formatCurrency(cart.total)}</span>
                </div>
                <Link href="/checkout/address" onClick={closeCart} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-200">
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
