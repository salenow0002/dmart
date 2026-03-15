import { useEffect, useRef } from "react";

const REVIEWS = [
  {
    id: 1,
    name: "Priya Sharma",
    location: "Mumbai",
    rating: 5,
    date: "12 Mar 2026",
    title: "Absolutely fresh & delicious!",
    body: "Ordered the 4KG combo pack — almonds were super crunchy and fresh. Delivery was fast. Will definitely reorder!",
    avatar: "PS",
    avatarBg: "#2874f0",
    verified: true,
    helpful: 34,
  },
  {
    id: 2,
    name: "Rahul Verma",
    location: "Delhi",
    rating: 5,
    date: "8 Mar 2026",
    title: "Best cashews I've ever had",
    body: "W240 grade cashews are jumbo and creamy. Perfect for kheer and as a snack. Packaging was airtight. 10/10!",
    avatar: "RV",
    avatarBg: "#388e3c",
    verified: true,
    helpful: 21,
  },
  {
    id: 3,
    name: "Anita Joshi",
    location: "Pune",
    rating: 4,
    date: "5 Mar 2026",
    title: "Great quality, fast shipping",
    body: "Pistachios were nicely salted and fresh. Slight delay in delivery but overall very satisfied. Good value for money.",
    avatar: "AJ",
    avatarBg: "#F7941D",
    verified: true,
    helpful: 18,
  },
  {
    id: 4,
    name: "Suresh Pillai",
    location: "Bangalore",
    rating: 5,
    date: "2 Mar 2026",
    title: "Gifted to family — they loved it!",
    body: "Bought the festival gift box for Diwali. Beautiful packaging, premium quality dry fruits. Everyone loved it.",
    avatar: "SP",
    avatarBg: "#c62828",
    verified: true,
    helpful: 47,
  },
  {
    id: 5,
    name: "Meena Iyer",
    location: "Chennai",
    rating: 5,
    date: "28 Feb 2026",
    title: "Pure & natural — no chemicals",
    body: "I've been searching for chemical-free walnuts for months. These are perfect! Rich Omega-3 flavor, no bitterness.",
    avatar: "MI",
    avatarBg: "#6a1b9a",
    verified: true,
    helpful: 29,
  },
  {
    id: 6,
    name: "Deepak Nair",
    location: "Hyderabad",
    rating: 4,
    date: "24 Feb 2026",
    title: "Good combo at great price",
    body: "The YUM YUM 5KG combo is an amazing deal. All 5 varieties are fresh. Almonds and raisins were especially good.",
    avatar: "DN",
    avatarBg: "#00695c",
    verified: true,
    helpful: 15,
  },
  {
    id: 7,
    name: "Kavya Reddy",
    location: "Hyderabad",
    rating: 5,
    date: "20 Feb 2026",
    title: "Perfect for daily health routine",
    body: "I add these almonds to my morning smoothie every day. Super fresh, no added oil or salt. Highly recommend!",
    avatar: "KR",
    avatarBg: "#e91e63",
    verified: true,
    helpful: 22,
  },
  {
    id: 8,
    name: "Arjun Singh",
    location: "Jaipur",
    rating: 5,
    date: "15 Feb 2026",
    title: "Cardamom is incredibly aromatic",
    body: "The cardamom is fresh and incredibly fragrant — much better than what's available locally. Will buy again for sure.",
    avatar: "AS",
    avatarBg: "#01579b",
    verified: true,
    helpful: 31,
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} width="14" height="14" viewBox="0 0 24 24" fill={s <= rating ? "#ff9f00" : "#e0e0e0"}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: (typeof REVIEWS)[0] }) {
  return (
    <div
      style={{ minWidth: 300, maxWidth: 300 }}
      className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 flex flex-col gap-3 shrink-0 hover:shadow-md transition-shadow"
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
          style={{ background: review.avatarBg }}
        >
          {review.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-800 text-sm truncate">{review.name}</div>
          <div className="text-xs text-gray-400">{review.location} · {review.date}</div>
        </div>
        {review.verified && (
          <span className="text-[10px] bg-green-50 text-green-700 border border-green-200 px-1.5 py-0.5 rounded font-medium shrink-0">
            ✓ Verified
          </span>
        )}
      </div>

      {/* Rating + Title */}
      <div>
        <StarRating rating={review.rating} />
        <div className="font-bold text-gray-800 text-sm mt-1">{review.title}</div>
      </div>

      {/* Body */}
      <p className="text-sm text-gray-600 leading-relaxed flex-1">"{review.body}"</p>

      {/* Helpful */}
      <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
        <span className="text-xs text-gray-400">Helpful?</span>
        <button className="text-xs text-[#2874f0] hover:underline font-medium">👍 Yes ({review.helpful})</button>
      </div>
    </div>
  );
}

export default function ReviewSlider() {
  const trackRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number>(0);
  const posRef = useRef<number>(0);

  // Duplicate reviews for seamless infinite loop
  const allReviews = [...REVIEWS, ...REVIEWS];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const speed = 0.5; // px per frame — very slow

    const animate = () => {
      posRef.current -= speed;
      const halfWidth = track.scrollWidth / 2;
      if (Math.abs(posRef.current) >= halfWidth) {
        posRef.current = 0;
      }
      track.style.transform = `translateX(${posRef.current}px)`;
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  // Overall rating summary
  const avg = (REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length).toFixed(1);

  return (
    <div className="bg-[#f1f3f6] min-h-screen p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Section header */}
        <div className="bg-white rounded-xl shadow-sm p-5 mb-5">
          <div className="flex items-center gap-6 flex-wrap">
            <div className="text-center">
              <div className="text-5xl font-black text-gray-900">{avg}</div>
              <StarRating rating={5} />
              <div className="text-xs text-gray-500 mt-1">{REVIEWS.length} reviews</div>
            </div>
            <div className="flex-1 min-w-48 space-y-1.5">
              {[5, 4, 3, 2, 1].map(star => {
                const count = REVIEWS.filter(r => r.rating === star).length;
                const pct = Math.round((count / REVIEWS.length) * 100);
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="text-gray-500 w-4 text-right">{star}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="#ff9f00"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div className="bg-[#ff9f00] h-2 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-gray-500 w-6">{pct}%</span>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-col gap-2">
              <div className="text-sm font-semibold text-gray-700">Ratings Summary</div>
              <div className="flex gap-2 flex-wrap">
                {["Freshness", "Packaging", "Value", "Delivery"].map(tag => (
                  <span key={tag} className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-1 rounded-full font-medium">
                    ✓ {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Slider title */}
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="font-bold text-gray-800 text-base">Customer Reviews</h3>
          <span className="text-xs text-gray-400 italic">Auto-scrolling ↔</span>
        </div>

        {/* Infinite slider */}
        <div className="overflow-hidden rounded-xl" style={{ WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)' }}>
          <div
            ref={trackRef}
            className="flex gap-4 py-2"
            style={{ willChange: 'transform', width: 'max-content' }}
          >
            {allReviews.map((review, i) => (
              <ReviewCard key={`${review.id}-${i}`} review={review} />
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4 italic">Hover over cards to read full reviews</p>
      </div>
    </div>
  );
}
