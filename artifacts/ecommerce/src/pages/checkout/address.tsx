import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useListAddresses } from "@workspace/api-client-react";
import { useAppCreateAddress, useAppDeleteAddress } from "@/hooks/use-ecommerce";
import { getAuthHeaders } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { Navbar } from "@/components/layout/navbar";
import { MapPin, Plus, Trash2, ArrowRight } from "lucide-react";
import { useState } from "react";

const addressSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(5, "Phone is required"),
  addressLine1: z.string().min(5, "Address is required"),
  addressLine2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  postalCode: z.string().min(3, "Zip is required"),
  country: z.string().min(2, "Country is required"),
  isDefault: z.boolean().default(false)
});

type FormValues = z.infer<typeof addressSchema>;

export default function AddressPage() {
  const [, setLocation] = useLocation();
  const { data, isLoading } = useListAddresses({ request: { headers: getAuthHeaders() } });
  const createAddress = useAppCreateAddress();
  const deleteAddress = useAppDeleteAddress();
  
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { isDefault: false, country: "India" }
  });

  const onSubmit = (values: FormValues) => {
    createAddress.mutate({ data: values }, {
      onSuccess: (newAddr) => {
        setShowForm(false);
        setSelectedId(newAddr.id);
        form.reset();
      }
    });
  };

  const handleContinue = () => {
    if (selectedId) {
      // Pass selected address ID to payment via sessionStorage or simple state
      sessionStorage.setItem('checkout_address_id', selectedId.toString());
      setLocation("/checkout/payment");
    }
  };

  const addresses = data?.addresses || [];

  return (
    <div className="min-h-screen bg-muted/20">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="flex items-center gap-4 mb-8 text-sm font-medium text-muted-foreground">
          <span className="text-primary">1. Address</span>
          <div className="w-12 h-px bg-border"></div>
          <span>2. Payment</span>
        </div>

        <div className="bg-card rounded-2xl shadow-sm border border-border p-6 sm:p-8">
          <h1 className="text-3xl font-display font-bold mb-8 text-foreground">Shipping Address</h1>

          {isLoading ? (
            <div className="h-40 bg-muted rounded-xl animate-pulse" />
          ) : (
            <div className="space-y-6">
              {addresses.length > 0 && !showForm && (
                <div className="grid gap-4">
                  {addresses.map(addr => (
                    <div 
                      key={addr.id} 
                      onClick={() => setSelectedId(addr.id)}
                      className={`relative p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-start gap-4 ${selectedId === addr.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 bg-background'}`}
                    >
                      <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selectedId === addr.id ? 'border-primary' : 'border-muted-foreground'}`}>
                        {selectedId === addr.id && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-semibold text-foreground">{addr.fullName}</h3>
                          {addr.isDefault && <span className="px-2 py-0.5 bg-accent/10 text-accent text-[10px] uppercase font-bold rounded">Default</span>}
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {addr.addressLine1} {addr.addressLine2}<br/>
                          {addr.city}, {addr.state} {addr.postalCode}<br/>
                          {addr.country} • {addr.phone}
                        </p>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); deleteAddress.mutate({ id: addr.id }); }}
                        className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {(!addresses.length || showForm) && (
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 bg-muted/30 p-6 rounded-xl border border-border/50">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Full Name</label>
                      <input {...form.register("fullName")} className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                      {form.formState.errors.fullName && <p className="text-red-500 text-xs mt-1">{form.formState.errors.fullName.message}</p>}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Phone Number</label>
                      <input {...form.register("phone")} className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Address Line 1</label>
                    <input {...form.register("addressLine1")} className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Address Line 2 (Optional)</label>
                    <input {...form.register("addressLine2")} className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="col-span-2 sm:col-span-1">
                      <label className="text-sm font-medium mb-1.5 block">City</label>
                      <input {...form.register("city")} className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="text-sm font-medium mb-1.5 block">State</label>
                      <input {...form.register("state")} className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="text-sm font-medium mb-1.5 block">Zip Code</label>
                      <input {...form.register("postalCode")} className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="text-sm font-medium mb-1.5 block">Country</label>
                      <input {...form.register("country")} className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                    </div>
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button type="submit" disabled={createAddress.isPending} className="px-6 py-2.5 bg-foreground text-background font-medium rounded-lg hover:bg-foreground/90 transition-colors">
                      {createAddress.isPending ? "Saving..." : "Save Address"}
                    </button>
                    {addresses.length > 0 && (
                      <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 bg-muted text-foreground font-medium rounded-lg hover:bg-muted/80 transition-colors">
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}

              {addresses.length > 0 && !showForm && (
                <button 
                  onClick={() => setShowForm(true)}
                  className="w-full py-4 border-2 border-dashed border-border rounded-xl text-muted-foreground font-medium hover:text-foreground hover:border-foreground/30 hover:bg-muted/50 transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add New Address
                </button>
              )}

              <div className="pt-8 mt-8 border-t border-border flex justify-end">
                <button 
                  onClick={handleContinue}
                  disabled={!selectedId}
                  className="px-8 py-3.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all hover:-translate-y-0.5"
                >
                  Continue to Payment <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
