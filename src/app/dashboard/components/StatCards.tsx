import { useEffect, useState } from "react";
import { MessageSquare, Users, Bot, Activity } from "lucide-react";
import { api } from "../../../lib/api";

interface Overview {
  total_conversations: number;
  total_contacts: number;
  ai_success: number;
  ai_failed: number;
  ai_reply_rate: number;
  avg_response_time: string;
}

/** Loads one dashboard address and says whether it is loading, ready or failed. */
export function useDashboard<T>(endpoint: string) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    setData(null);
    setFailed(false);
    api
      .get<T>(endpoint)
      .then((result) => current && setData(result))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [endpoint]);
  return { data, failed };
}

export function Note({ children }: { children: string }) {
  return (
    <p className="text-[#6b7280] text-sm py-2" style={{ fontFamily: "'Inter', sans-serif" }}>
      {children}
    </p>
  );
}

export function StatCards({ businessId }: { businessId?: number }) {
  const { data, failed } = useDashboard<Overview>(
    `/analytics/overview/${businessId ? `?business_id=${businessId}` : ""}`
  );
  const replied = data ? data.ai_success + data.ai_failed > 0 : false;
  const cards = [
    { label: "Conversations", value: data?.total_conversations.toLocaleString(), icon: MessageSquare, color: "#37b24d" },
    { label: "Contacts", value: data?.total_contacts.toLocaleString(), icon: Users, color: "#3b82f6" },
    { label: "Replies sent successfully", value: data && (replied ? `${data.ai_reply_rate}%` : "None yet"), icon: Bot, color: "#8b5cf6" },
    { label: "Average time to write a reply", value: data && (replied ? data.avg_response_time : "None yet"), icon: Activity, color: "#f59e0b" },
  ];

  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-busy={!data && !failed}>
        {cards.map((card) => (
          <div key={card.label} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: `${card.color}10` }}>
              <card.icon size={18} style={{ color: card.color }} />
            </div>
            {card.value || failed ? (
              <p className="text-2xl text-[#1a1a2e] font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>{card.value || "–"}</p>
            ) : (
              <div className="h-8 w-20 rounded-lg bg-gray-100 animate-pulse" />
            )}
            <p className="text-[#6b7280] text-xs mt-1" style={{ fontFamily: "'Inter', sans-serif" }}>{card.label}</p>
          </div>
        ))}
      </div>
      {failed && <Note>We could not load your numbers. Please refresh the page.</Note>}
    </div>
  );
}
