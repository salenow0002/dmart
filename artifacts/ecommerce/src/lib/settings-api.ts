const API_BASE = `${import.meta.env.BASE_URL}api/settings`.replace(/\/\//g, '/');

export async function fetchSettings(): Promise<Record<string, string>> {
  const res = await fetch(API_BASE);
  if (!res.ok) return {};
  return res.json();
}

interface BannerResponse {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl?: string;
  isActive: boolean;
  sortOrder: number;
}

export async function fetchBanners(): Promise<BannerResponse[]> {
  const res = await fetch(`${API_BASE}/banners`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.banners || [];
}
