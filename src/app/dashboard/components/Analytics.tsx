import { BarChart3, TrendingUp } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { Note, StatCards, useDashboard } from "./StatCards";

interface ChannelStats {
  channel_id: number;
  name: string;
  status: string;
  message_count: number;
  conversation_count: number;
}

interface BroadcastStats {
  broadcast_id: number;
  name: string;
  status: string;
  total: number;
  delivered: number;
  failed: number;
  success_rate: number;
}

const inter = { fontFamily: "'Inter', sans-serif" };
const syne = { fontFamily: "'Syne', sans-serif" };

export function Analytics() {
  const { business } = useAuth();
  const query = business ? `?business_id=${business.id}` : "";
  const channels = useDashboard<ChannelStats[]>(`/analytics/channels/${query}`);
  const broadcasts = useDashboard<BroadcastStats[]>(`/analytics/broadcasts/${query}`);
  const failed = "We could not load this. Please refresh the page.";

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-[#1a1a2e] text-xl font-bold" style={syne}>Analytics</h1>
        <p className="text-[#6b7280] text-sm mt-1" style={inter}>All your results since you started.</p>
      </div>

      <StatCards businessId={business?.id} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={18} className="text-[#37b24d]" />
            <h2 className="text-[#1a1a2e] font-semibold" style={syne}>Channels</h2>
          </div>
          {channels.failed ? (
            <Note>{failed}</Note>
          ) : !channels.data ? (
            <Note>Loading…</Note>
          ) : channels.data.length === 0 ? (
            <Note>No channel yet. Connect WhatsApp to start.</Note>
          ) : (
            channels.data.map((ch) => (
              <div key={ch.channel_id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-[#1a1a2e] text-sm font-medium" style={inter}>{ch.name}</p>
                  <p className="text-[#6b7280] text-xs" style={inter}>
                    {ch.message_count.toLocaleString()} messages · {ch.conversation_count.toLocaleString()} conversations
                  </p>
                </div>
                <span className={`text-xs font-medium ${ch.status === "active" ? "text-[#2b8a3e]" : "text-[#6b7280]"}`} style={inter}>
                  {ch.status === "active" ? "Connected" : "Not connected"}
                </span>
              </div>
            ))
          )}
        </section>

        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-[#37b24d]" />
            <h2 className="text-[#1a1a2e] font-semibold" style={syne}>Broadcasts</h2>
          </div>
          {broadcasts.failed ? (
            <Note>{failed}</Note>
          ) : !broadcasts.data ? (
            <Note>Loading…</Note>
          ) : broadcasts.data.length === 0 ? (
            <Note>You have not made a broadcast yet.</Note>
          ) : (
            broadcasts.data.map((b) => (
              <div key={b.broadcast_id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-[#1a1a2e] text-sm font-medium" style={inter}>{b.name}</p>
                  <p className="text-[#6b7280] text-xs" style={inter}>
                    {b.status === "sent" ? `Sent: ${b.delivered} of ${b.total} · Failed: ${b.failed}` : "Not sent yet"}
                  </p>
                </div>
                {b.status === "sent" && (
                  <span className="text-[#2b8a3e] text-sm font-semibold" style={inter}>{b.success_rate}%</span>
                )}
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
