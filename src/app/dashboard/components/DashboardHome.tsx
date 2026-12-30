import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import type { Conversation } from "../../../lib/api";
import { Note, StatCards, useDashboard } from "./StatCards";

const inter = { fontFamily: "'Inter', sans-serif" };

export function DashboardHome() {
  const { business } = useAuth();
  const { data, failed } = useDashboard<Conversation[]>(
    `/conversations/${business ? `?business_id=${business.id}` : ""}`
  );
  const recent = (data ?? []).filter((c) => c.last_message).slice(0, 5);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-[#1a1a2e] text-xl font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>
          Welcome back{business ? `, ${business.name}` : ""}
        </h1>
        <p className="text-[#6b7280] text-sm mt-1" style={inter}>Your results so far.</p>
      </div>

      <StatCards businessId={business?.id} />

      <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-[#1a1a2e] font-semibold mb-4" style={{ fontFamily: "'Syne', sans-serif" }}>Recent messages</h2>
        {failed ? (
          <Note>We could not load your messages. Please refresh the page.</Note>
        ) : !data ? (
          <Note>Loading…</Note>
        ) : recent.length === 0 ? (
          <div className="flex flex-wrap items-center gap-x-4">
            <Note>No messages yet.</Note>
            <Link to="/dashboard/channels" className="text-[#2b8a3e] text-sm font-semibold hover:underline" style={inter}>
              Connect WhatsApp
            </Link>
          </div>
        ) : (
          recent.map((c) => (
            <Link key={c.id} to="/dashboard/inbox" className="flex items-center gap-4 py-3 border-b border-gray-100 last:border-0">
              <div className="flex-1 min-w-0">
                <p className="text-[#1a1a2e] text-sm font-medium truncate" style={inter}>{c.contact.name || c.contact.phone || c.contact.email}</p>
                <p className="text-[#6b7280] text-sm truncate" style={inter}>{c.last_message!.content}</p>
              </div>
              <time className="text-[#6b7280] text-xs shrink-0" dateTime={c.last_message!.created_at} style={inter}>
                {new Date(c.last_message!.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </time>
            </Link>
          ))
        )}
      </section>
    </div>
  );
}
