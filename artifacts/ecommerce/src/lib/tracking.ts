declare global {
  interface Window {
    fbq?: (action: string, event: string, params?: Record<string, unknown>) => void;
    gtag?: (command: string, event: string, params?: Record<string, unknown>) => void;
  }
}

export function trackEvent(eventName: string, params?: Record<string, unknown>) {
  if (window.fbq) {
    window.fbq("track", eventName, params);
  }

  if (window.gtag) {
    const gaEventMap: Record<string, string> = {
      ViewContent: "view_item",
      AddToCart: "add_to_cart",
      InitiateCheckout: "begin_checkout",
      Purchase: "purchase",
    };
    window.gtag("event", gaEventMap[eventName] || eventName, params);
  }
}
