import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useListAddresses } from "@workspace/api-client-react";
import { useAppCreateAddress, useAppDeleteAddress } from "@/hooks/use-ecommerce";
import { getAuthHeaders } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { Navbar } from "@/components/layout/navbar";
import { MapPin, Plus, Trash2, ArrowRight, Check } from "lucide-react";
import { useState } from "react";

const addressSchema = z.object({
  fullName: z.string().min(2, "Required"),
  phone: z.string().min(5, "Required"),
  addressLine1: z.string().min(5, "Required"),
  addressLine2: z.string().optional(),
  city: z.string().min(2, "Required"),
  state: z.string().min(2, "Required"),
  postalCode: z.string().min(3, "Required"),
  country: z.string().min(2, "Required"),
  isDefault: z.boolean().default(false)
});

type FormValues = z.infer<typeof addressSchema>;

const inputCls = "w-full px-2.5 py-1.5 rounded border border-gray-300 focus:ring-1 focus:ring-[#006B3F] focus:border-[#006B3F] outline-none text-sm bg-white";
const labelCls = "text-[11px] font-semibold text-gray-600 mb-0.5 block";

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
        form.reset({ isDefault: false, country: "India" });
        if (values.state) sessionStorage.setItem("_ustate", values.state);
      }
    });
  };

  const handleContinue = () => {
    if (selectedId) {
      sessionStorage.setItem("checkout_address_id", selectedId.toString());
      setLocation("/checkout/payment");
    }
  };

  const addresses = data?.addresses || [];
  const formVisible = !addresses.length || showForm;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-lg mx-auto w-full px-3 pt-3 pb-20">
        {/* Step bar */}
        <div className="flex items-center gap-2 mb-3 text-xs font-medium">
          <span className="flex items-center gap-1 text-[#006B3F] font-bold">
            <span className="w-5 h-5 rounded-full bg-[#006B3F] text-white flex items-center justify-center text-[10px]">1</span>
            Address
          </span>
          <div className="flex-1 h-px bg-gray-300" />
          <span className="flex items-center gap-1 text-gray-400">
            <span className="w-5 h-5 rounded-full border border-gray-300 text-gray-400 flex items-center justify-center text-[10px]">2</span>
            Payment
          </span>
        </div>

        {/* Saved addresses list */}
        {!isLoading && addresses.length > 0 && !showForm && (
          <div className="space-y-2 mb-2">
            {addresses.map(addr => (
              <div
                key={addr.id}
                onClick={() => setSelectedId(addr.id)}
                className={`relative flex items-start gap-2.5 p-3 rounded-lg border-2 cursor-pointer transition-all ${selectedId === addr.id ? "border-[#006B3F] bg-green-50" : "border-gray-200 bg-white"}`}
              >
                <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${selectedId === addr.id ? "border-[#006B3F] bg-[#006B3F]" : "border-gray-400"}`}>
                  {selectedId === addr.id && <Check className="w-2.5 h-2.5 text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800">{addr.fullName} <span className="font-normal text-gray-500">• {addr.phone}</span></p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed truncate">
                    {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ""}, {addr.city}, {addr.state} {addr.postalCode}
                  </p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteAddress.mutate({ id: addr.id }); }}
                  className="p-1 text-gray-300 hover:text-red-500 transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            <button
              onClick={() => setShowForm(true)}
              className="w-full py-2 border border-dashed border-gray-300 rounded-lg text-xs text-gray-500 hover:text-[#006B3F] hover:border-[#006B3F] flex items-center justify-center gap-1.5 transition-colors bg-white"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Address
            </button>
          </div>
        )}

        {/* Address form */}
        {(isLoading) ? (
          <div className="h-32 bg-gray-100 rounded-lg animate-pulse" />
        ) : formVisible && (
          <form onSubmit={form.handleSubmit(onSubmit)} className="bg-white rounded-lg border border-gray-200 p-3 space-y-2">
            <p className="text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#006B3F]" /> Delivery Address
            </p>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelCls}>Full Name *</label>
                <input {...form.register("fullName")} placeholder="Anamika Jaiswal" className={inputCls} />
                {form.formState.errors.fullName && <p className="text-red-500 text-[10px] mt-0.5">{form.formState.errors.fullName.message}</p>}
              </div>
              <div>
                <label className={labelCls}>Phone *</label>
                <input {...form.register("phone")} placeholder="9876543210" className={inputCls} />
                {form.formState.errors.phone && <p className="text-red-500 text-[10px] mt-0.5">{form.formState.errors.phone.message}</p>}
              </div>
            </div>

            <div>
              <label className={labelCls}>House / Flat / Street *</label>
              <input {...form.register("addressLine1")} placeholder="123, MG Road" className={inputCls} />
              {form.formState.errors.addressLine1 && <p className="text-red-500 text-[10px] mt-0.5">{form.formState.errors.addressLine1.message}</p>}
            </div>

            <div>
              <label className={labelCls}>Area / Landmark (Optional)</label>
              <input {...form.register("addressLine2")} placeholder="Near Central Mall" className={inputCls} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelCls}>City *</label>
                <input {...form.register("city")} placeholder="Mumbai" className={inputCls} />
                {form.formState.errors.city && <p className="text-red-500 text-[10px] mt-0.5">{form.formState.errors.city.message}</p>}
              </div>
              <div>
                <label className={labelCls}>State *</label>
                <input {...form.register("state")} placeholder="Maharashtra" className={inputCls} />
                {form.formState.errors.state && <p className="text-red-500 text-[10px] mt-0.5">{form.formState.errors.state.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelCls}>PIN Code *</label>
                <input {...form.register("postalCode")} placeholder="400001" className={inputCls} />
                {form.formState.errors.postalCode && <p className="text-red-500 text-[10px] mt-0.5">{form.formState.errors.postalCode.message}</p>}
              </div>
              <div>
                <label className={labelCls}>Country *</label>
                <input {...form.register("country")} className={inputCls} />
              </div>
            </div>

            {addresses.length > 0 && (
              <button type="button" onClick={() => setShowForm(false)} className="text-xs text-gray-400 hover:text-gray-600 underline mt-1">
                ← Back to saved addresses
              </button>
            )}
          </form>
        )}
        {/* Trusted courier strip — animated marquee */}
        <style>{`
          @keyframes marquee-courier {
            0%   { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .marquee-courier { animation: marquee-courier 18s linear infinite; }
          .marquee-courier:hover { animation-play-state: paused; }
          .courier-card img { object-fit: contain; }
        `}</style>
        <div className="mt-3 bg-white rounded-lg border border-gray-200 px-3 py-2.5">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-2.5 flex items-center gap-1">
            🚚 Delivered by Trusted Partners
          </p>
          <div className="overflow-hidden w-full">
            <div className="marquee-courier flex gap-3 w-max">
              {[...Array(2)].flatMap(() => [
                {
                  name: "Delhivery", color: "#d7263d", bg: "#fff0f0", border: "#ffc0c8",
                  logo: (
                    <svg viewBox="0 0 120 36" width="72" height="22">
                      <rect x="0" y="8" width="8" height="8" rx="2" fill="#d7263d"/>
                      <rect x="0" y="18" width="8" height="8" rx="2" fill="#d7263d"/>
                      <rect x="10" y="3" width="8" height="8" rx="2" fill="#d7263d" opacity="0.6"/>
                      <text x="22" y="22" fontFamily="Arial Black,sans-serif" fontSize="13" fontWeight="900" fill="#d7263d" letterSpacing="-0.5">Delhivery</text>
                    </svg>
                  )
                },
                {
                  name: "BlueDart", color: "#00357a", bg: "#e8f2ff", border: "#9ab8f5",
                  logo: (
                    <svg viewBox="0 0 110 36" width="72" height="22">
                      <polygon points="4,18 14,6 14,30" fill="#f47920"/>
                      <text x="18" y="16" fontFamily="Arial,sans-serif" fontSize="9" fontWeight="900" fill="#00357a">BLUE</text>
                      <text x="18" y="27" fontFamily="Arial,sans-serif" fontSize="9" fontWeight="900" fill="#f47920">DART</text>
                    </svg>
                  )
                },
                {
                  name: "DTDC", color: "#c8102e", bg: "#fff8e1", border: "#ffe082",
                  logo: (
                    <svg viewBox="0 0 80 36" width="60" height="22">
                      <rect x="0" y="6" width="80" height="24" rx="3" fill="#ffcd00"/>
                      <text x="8" y="23" fontFamily="Arial Black,sans-serif" fontSize="14" fontWeight="900" fill="#c8102e" letterSpacing="1">DTDC</text>
                    </svg>
                  )
                },
                {
                  name: "Ekart", color: "#047a3c", bg: "#e8f5e9", border: "#a5d6a7",
                  logo: (
                    <svg viewBox="0 0 90 36" width="66" height="22">
                      <rect x="0" y="4" width="32" height="28" rx="4" fill="#047a3c"/>
                      <text x="5" y="24" fontFamily="Arial Black,sans-serif" fontSize="18" fontWeight="900" fill="white">e</text>
                      <text x="36" y="23" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="700" fill="#047a3c">kart</text>
                    </svg>
                  )
                },
                {
                  name: "FedEx", color: "#4d148c", bg: "#f5f0ff", border: "#c9a0ff",
                  logo: (
                    <svg viewBox="0 0 100 36" width="68" height="22">
                      <text x="0" y="25" fontFamily="Arial Black,sans-serif" fontSize="22" fontWeight="900" fill="#4d148c">Fed</text>
                      <text x="44" y="25" fontFamily="Arial Black,sans-serif" fontSize="22" fontWeight="900" fill="#f47920">Ex</text>
                    </svg>
                  )
                },
              ]).map((c, i) => (
                <div
                  key={i}
                  className="courier-card flex flex-col items-center justify-center gap-1 rounded-xl border shrink-0 px-2"
                  style={{ width: 88, height: 58, background: c.bg, borderColor: c.border }}
                >
                  <div className="flex items-center justify-center w-full h-8">
                    {c.logo}
                  </div>
                  <span className="text-[8px] font-semibold tracking-wide" style={{ color: c.color }}>{c.name}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-[10px] text-gray-400 mt-2">📦 Dispatched within 24 hrs • 3–7 day delivery across India</p>
        </div>
      </main>

      {/* Sticky bottom — both buttons always visible */}
      <div style={{ left: 0, right: 0 }} className="fixed bottom-0 z-50 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.08)] px-3 py-2.5 flex gap-2 w-full">
        {formVisible ? (
          <>
            <button
              type="button"
              onClick={form.handleSubmit(onSubmit)}
              disabled={createAddress.isPending}
              className="flex-1 py-2.5 bg-[#006B3F] hover:bg-green-800 text-white font-bold rounded text-sm disabled:opacity-60"
            >
              {createAddress.isPending ? "Saving…" : "Save Address"}
            </button>
            <button
              type="button"
              onClick={handleContinue}
              disabled={!selectedId}
              className="flex-1 py-2.5 bg-[#F7941D] hover:bg-[#e8870f] text-white font-bold rounded text-sm disabled:opacity-40 flex items-center justify-center gap-1"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="flex-1 py-2.5 border-2 border-[#006B3F] text-[#006B3F] font-bold rounded text-sm flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Address
            </button>
            <button
              type="button"
              onClick={handleContinue}
              disabled={!selectedId}
              className="flex-1 py-2.5 bg-[#006B3F] hover:bg-green-800 text-white font-bold rounded text-sm disabled:opacity-40 flex items-center justify-center gap-1"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
