import { useQueryClient } from "@tanstack/react-query";
import { 
  useAddToCart, 
  useUpdateCartItem, 
  useRemoveFromCart,
  useCreateAddress,
  useUpdateAddress,
  useDeleteAddress,
  useCreateOrder,
  useAdminCreateProduct,
  useAdminUpdateProduct,
  useAdminDeleteProduct,
  useAdminUpdateOrderStatus,
  getGetCartQueryKey,
  getListAddressesQueryKey,
  getListOrdersQueryKey,
  getAdminListProductsQueryKey,
  getAdminListOrdersQueryKey,
  getAdminGetStatsQueryKey
} from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { trackEvent } from "@/lib/tracking";

// Wrappers for mutations to automatically attach headers and handle cache invalidation
export function useAppAddToCart() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useAddToCart({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: (_data: unknown, variables: { data: { productId: number; quantity: number } }) => {
        qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
        trackEvent("AddToCart", { content_ids: [variables?.data?.productId], currency: "INR" });
        toast({ title: "Added to cart", description: "Item successfully added to your cart." });
      },
      onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to add item." })
    }
  });
}

export function useAppUpdateCartItem() {
  const qc = useQueryClient();
  return useUpdateCartItem({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetCartQueryKey() })
    }
  });
}

export function useAppRemoveFromCart() {
  const qc = useQueryClient();
  return useRemoveFromCart({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetCartQueryKey() })
    }
  });
}

export function useAppCreateAddress() {
  const qc = useQueryClient();
  return useCreateAddress({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListAddressesQueryKey() })
    }
  });
}

export function useAppDeleteAddress() {
  const qc = useQueryClient();
  return useDeleteAddress({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListAddressesQueryKey() })
    }
  });
}

export function useAppCreateOrder() {
  const qc = useQueryClient();
  return useCreateOrder({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
        qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
      }
    }
  });
}

// Admin Hooks
export function useAppAdminCreateProduct() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useAdminCreateProduct({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getAdminListProductsQueryKey() });
        toast({ title: "Product Created", description: "The product has been successfully created." });
      }
    }
  });
}

export function useAppAdminUpdateProduct() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useAdminUpdateProduct({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getAdminListProductsQueryKey() });
        toast({ title: "Product Updated" });
      }
    }
  });
}

export function useAppAdminDeleteProduct() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useAdminDeleteProduct({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getAdminListProductsQueryKey() });
        toast({ title: "Product Deleted" });
      }
    }
  });
}

export function useAppAdminUpdateOrderStatus() {
  const qc = useQueryClient();
  return useAdminUpdateOrderStatus({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getAdminListOrdersQueryKey() });
        qc.invalidateQueries({ queryKey: getAdminGetStatsQueryKey() });
      }
    }
  });
}
