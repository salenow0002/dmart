import { useState, useEffect, useRef } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { adminApi } from "@/lib/admin-api";
import { Activity, Users, MapPin, Globe, RefreshCw } from "lucide-react";

interface PageStat { name: string; count: number; }
interface StateStat { name: string; count: number; }
interface LiveData {
  total: number;
  pages: PageStat[];
  states: StateStat[];
  updatedAt: number;
}

const INDIAN_STATE_COLORS: Record<string, string> = {
  "Maharashtra": "#F7941D", "Delhi": "#E53935", "Karnataka": "#43A047",
  "Tamil Nadu": "#1E88E5", "Gujarat": "#8E24AA", "Rajasthan": "#F4511E",
  "Uttar Pradesh": "#00ACC1", "West Bengal": "#6D4C41", "Telangana": "#3949AB",
  "Andhra Pradesh": "#00897B", "Kerala": "#FDD835", "Punjab": "#D81B60",
  "Haryana": "#5E35B1", "Madhya Pradesh": "#039BE5", "Bihar": "#7CB342",
};

function colorFor(name: string, idx: number) {
  if (INDIAN_STATE_COLORS[name]) return INDIAN_STATE_COLORS[name];
  const PALETTE = ["#F7941D","#E53935","#43A047","#1E88E5","#8E24AA","#F4511E","#00ACC1","#6D4C41","#3949AB"];
  return PALETTE[idx % PALETTE.length];
}

export default function AdminLiveView() {
  const [data, setData] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  const [secondsAgo, setSecondsAgo] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  const loadData = async () => {
    try {
      const res = await adminApi.getLiveVisitors() as LiveData;
      setData(res);
      setLastRefresh(Date.now());
      setSecondsAgo(0);
    } catch {
      // keep stale data
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const poll = setInterval(loadData, 5000);
    return () => clearInterval(poll);
  }, []);

  useEffect(() => {
    timerRef.current = setInterval(() => setSecondsAgo(s => s + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [lastRefresh]);

  const maxPage = data?.pages[0]?.count || 1;
  const maxState = data?.states[0]?.count || 1;

  return (
    <AdminLayout>
      <style>{`
        @keyframes live-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(1.3)} }
        @keyframes bar-grow { from{width:0} to{width:var(--bar-w)} }
        .live-dot { animation: live-pulse 1.2s ease-in-out infinite; }
        .bar-animate { animation: bar-grow 0.6s ease-out forwards; }
      `}</style>

      <div className="max-w-4xl mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="live-dot inline-block w-3 h-3 rounded-full bg-green-500"></span>
            <h2 className="text-xl font-black text-gray-800">Live View</h2>
            <span className="text-xs text-gray-400 font-medium">refreshes every 5s</span>
          </div>
          <button
            onClick={() => { setLoading(true); loadData(); }}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            {secondsAgo < 2 ? "Just updated" : `${secondsAgo}s ago`}
          </button>
        </div>

        {/* Big visitor count card */}
        <div className="bg-gradient-to-br from-[#006B3F] to-[#004d2e] rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-white/20 p-2 rounded-xl">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-green-200 text-sm font-medium">Right now on your store</p>
              <p className="text-5xl font-black tracking-tight leading-none mt-1">
                {loading && !data ? "–" : (data?.total ?? 0)}
              </p>
            </div>
          </div>
          <p className="text-green-300 text-sm mt-3 flex items-center gap-1.5">
            <Activity className="w-4 h-4" />
            {(data?.total ?? 0) === 0
              ? "No active visitors — open the store in another tab to see yourself appear"
              : `${data?.total} visitor${(data?.total ?? 0) !== 1 ? "s" : ""} browsing live`}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Top Pages */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-4 h-4 text-[#006B3F]" />
              <h3 className="font-bold text-gray-800 text-sm">Top Pages</h3>
              <span className="ml-auto text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">live</span>
            </div>

            {!data || data.pages.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <Globe className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No page data yet</p>
                <p className="text-xs mt-1">Visitors will appear here once they open the store</p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.pages.map((p, i) => {
                  const pct = Math.round((p.count / maxPage) * 100);
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-700 truncate max-w-[200px]">{p.name}</span>
                        <span className="text-xs font-bold text-[#006B3F] ml-2 shrink-0">{p.count}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="bar-animate h-full rounded-full bg-[#006B3F]"
                          style={{ "--bar-w": `${pct}%`, width: `${pct}%` } as React.CSSProperties}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Top States */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-[#F7941D]" />
              <h3 className="font-bold text-gray-800 text-sm">Visitors by State</h3>
              <span className="ml-auto text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">live</span>
            </div>

            {!data || data.states.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <MapPin className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No state data yet</p>
                <p className="text-xs mt-1">State is captured when a visitor saves their address</p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.states.slice(0, 8).map((s, i) => {
                  const pct = Math.round((s.count / maxState) * 100);
                  const color = colorFor(s.name, i);
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                          <span className="text-xs font-medium text-gray-700">{s.name}</span>
                        </div>
                        <span className="text-xs font-bold ml-2 shrink-0" style={{ color }}>{s.count}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="bar-animate h-full rounded-full"
                          style={{ "--bar-w": `${pct}%`, width: `${pct}%`, background: color } as React.CSSProperties}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Visitor list (individual sessions) */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-purple-500" />
            <h3 className="font-bold text-gray-800 text-sm">Recent Activity Feed</h3>
          </div>

          {!data || (data.pages.length === 0 && data.states.length === 0) ? (
            <p className="text-sm text-gray-400 text-center py-6">No activity yet — open the storefront to begin tracking</p>
          ) : (
            <div className="space-y-2">
              {data.pages.map((p, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <span className="live-dot w-2 h-2 rounded-full bg-green-500 shrink-0" style={{ animationDelay: `${i * 0.2}s` }} />
                  <span className="text-xs text-gray-600 flex-1">{p.name}</span>
                  <span className="text-[10px] font-bold text-white bg-[#006B3F] px-2 py-0.5 rounded-full">
                    {p.count} {p.count === 1 ? "visitor" : "visitors"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  );
}
