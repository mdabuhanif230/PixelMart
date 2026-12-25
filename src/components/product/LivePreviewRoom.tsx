"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, Copy, Monitor, Radio, Smartphone, Sparkles, Tablet, Users } from "lucide-react";
import { API_URL } from "@/lib/api";
import { toast } from "@/lib/toast";

type PreviewDevice = "desktop" | "tablet" | "mobile";
type PreviewState = { accent: string; device: PreviewDevice; headline: string };
type RoomMessage = {
  type: "snapshot" | "state" | "presence";
  state?: PreviewState;
  viewerCount?: number;
  sourceId?: string;
};

const palette = [
  { name: "Violet", value: "#8b5cf6" },
  { name: "Volt", value: "#cbff3d" },
  { name: "Sky", value: "#38bdf8" },
  { name: "Rose", value: "#fb7185" },
];

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().replaceAll("-", "")
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
}

export function LivePreviewRoom({ productName }: { productName: string }) {
  const [roomId, setRoomId] = useState("");
  const [clientId] = useState(() => makeId());
  const [status, setStatus] = useState<"idle" | "connecting" | "live" | "reconnecting">("connecting");
  const [viewerCount, setViewerCount] = useState(1);
  const [preview, setPreview] = useState<PreviewState>({
    accent: palette[0].value,
    device: "desktop",
    headline: "Build something brilliant",
  });
  const previewRef = useRef(preview);
  const publishTimer = useRef<number | null>(null);

  useEffect(() => {
    const sharedRoom = new URLSearchParams(window.location.search).get("previewRoom");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync room from the URL on mount
    if (sharedRoom && /^[a-z0-9-]{12,80}$/i.test(sharedRoom)) setRoomId(sharedRoom);
  }, []);

  useEffect(() => {
    previewRef.current = preview;
  }, [preview]);

  useEffect(() => {
    if (!roomId || !clientId) return;

    const roomUrl = `${API_URL.replace(/\/$/, "")}/preview-rooms/${encodeURIComponent(roomId)}`;
    const events = new EventSource(`${roomUrl}/events?clientId=${encodeURIComponent(clientId)}`);

    events.onopen = () => setStatus("live");
    events.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as RoomMessage;
        if (typeof message.viewerCount === "number") setViewerCount(message.viewerCount);
        if (message.state && message.sourceId !== clientId) {
          previewRef.current = message.state;
          setPreview(message.state);
        }
      } catch {
        setStatus("reconnecting");
      }
    };
    events.onerror = () => setStatus("reconnecting");

    const sendPresence = () => {
      void fetch(`${roomUrl}/presence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId }),
        keepalive: true,
      }).catch(() => setStatus("reconnecting"));
    };
    sendPresence();
    const presenceTimer = window.setInterval(sendPresence, 12000);

    return () => {
      events.close();
      window.clearInterval(presenceTimer);
      if (publishTimer.current) window.clearTimeout(publishTimer.current);
    };
  }, [roomId, clientId]);

  const openRoom = () => {
    const nextRoomId = makeId();
    const url = new URL(window.location.href);
    url.searchParams.set("previewRoom", nextRoomId);
    window.history.replaceState(null, "", url);
    setStatus("connecting");
    setRoomId(nextRoomId);
  };

  const editPreview = (patch: Partial<PreviewState>) => {
    const next = { ...previewRef.current, ...patch };
    previewRef.current = next;
    setPreview(next);
    if (!roomId || !clientId) return;

    if (publishTimer.current) window.clearTimeout(publishTimer.current);
    publishTimer.current = window.setTimeout(() => {
      const roomUrl = `${API_URL.replace(/\/$/, "")}/preview-rooms/${encodeURIComponent(roomId)}/state`;
      void fetch(roomUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, state: next }),
      }).then((response) => {
        if (!response.ok) throw new Error("Could not sync this preview.");
        setStatus("live");
      }).catch(() => setStatus("reconnecting"));
    }, 180);
  };

  const shareRoom = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Room link copied", "Anyone with this link can join and edit the preview.");
    } catch {
      toast.error("Could not copy link", "Copy the room URL from your address bar.");
    }
  };

  const deviceWidth = preview.device === "desktop" ? "w-full" : preview.device === "tablet" ? "w-full max-w-[430px]" : "w-full max-w-[285px]";
  const deviceIcon = preview.device === "desktop" ? <Monitor size={15} /> : preview.device === "tablet" ? <Tablet size={15} /> : <Smartphone size={15} />;

  return (
    <section className="card-flat mt-7 overflow-hidden border border-volt/20" aria-label="Live product preview room">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-volt/10 text-volt"><Sparkles size={18} /></span>
          <div>
            <p className="font-display text-base font-semibold text-ink">Live Preview Room</p>
            <p className="text-xs text-mute">Try the product together before you buy</p>
          </div>
        </div>
        {roomId ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${status === "live" ? "border-success/30 bg-success/10 text-success" : "border-line bg-surface-2 text-mute"}`}>
              <Radio size={12} className={status === "live" ? "animate-pulse" : ""} />
              {status === "live" ? "Live" : status === "connecting" ? "Connecting" : "Reconnecting"}
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-xs text-mute"><Users size={13} /> {viewerCount} viewing</span>
            <button type="button" onClick={shareRoom} className="btn btn-outline-dark btn-sm gap-1.5"><Copy size={13} /> Share room</button>
          </div>
        ) : (
          <button type="button" onClick={openRoom} className="btn btn-volt btn-sm gap-2"><Radio size={14} /> Start a live room</button>
        )}
      </div>

      {!roomId ? (
        <div className="grid gap-5 px-5 py-5 sm:grid-cols-[1fr_auto] sm:items-center sm:px-6">
          <div>
            <p className="text-sm font-semibold text-ink">See how it feels before checkout.</p>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-mute">Open an interactive sample, tune its look, and share one room link so a teammate can try the same preview with you.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-faint"><Activity size={14} className="text-volt" /> Changes sync live</div>
        </div>
      ) : (
        <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="space-y-5 rounded-xl border border-line bg-surface-2/60 p-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-faint">Customize</p>
              <label htmlFor={`preview-title-${roomId}`} className="mt-3 block text-xs font-medium text-mute">Preview headline</label>
              <input id={`preview-title-${roomId}`} value={preview.headline} maxLength={72} onChange={(event) => editPreview({ headline: event.target.value })} className="input input-bordered mt-1.5 h-10 w-full border-line bg-surface text-sm text-ink" />
            </div>
            <div>
              <p className="text-xs font-medium text-mute">Accent color</p>
              <div className="mt-2 flex gap-2" role="group" aria-label="Preview accent color">
                {palette.map((color) => (
                  <button key={color.value} type="button" title={color.name} aria-label={`${color.name} accent`} aria-pressed={preview.accent === color.value} onClick={() => editPreview({ accent: color.value })} className={`h-8 w-8 rounded-full border-2 transition ${preview.accent === color.value ? "border-ink ring-2 ring-volt/30" : "border-transparent"}`} style={{ backgroundColor: color.value }} />
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-mute">Device preview</p>
              <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg border border-line bg-obsidian p-1">
                {(["desktop", "tablet", "mobile"] as const).map((device) => (
                  <button key={device} type="button" aria-label={`${device} preview`} aria-pressed={preview.device === device} onClick={() => editPreview({ device })} className={`flex justify-center rounded-md p-2 ${preview.device === device ? "bg-surface-2 text-volt" : "text-faint hover:text-ink"}`}>
                    {device === "desktop" ? <Monitor size={15} /> : device === "tablet" ? <Tablet size={15} /> : <Smartphone size={15} />}
                  </button>
                ))}
              </div>
            </div>
            <p className="border-t border-line pt-3 text-[11px] leading-relaxed text-faint">Room links are editable by anyone who has the link.</p>
          </aside>

          <div className="min-w-0 rounded-xl border border-line bg-obsidian p-3 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-faint">
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Shared preview · {productName}</span>
              <span className="flex items-center gap-1.5">{deviceIcon} {preview.device}</span>
            </div>
            <div className="mx-auto transition-[max-width] duration-300">
              <div className={`mx-auto ${deviceWidth} overflow-hidden rounded-xl border border-line bg-[#f7f5ff] text-[#18152b] shadow-2xl transition-all duration-300`}>
                <div className="flex h-8 items-center gap-1.5 border-b border-black/5 bg-white/80 px-3">
                  <span className="h-2 w-2 rounded-full bg-rose-400" /><span className="h-2 w-2 rounded-full bg-amber-300" /><span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="ml-2 truncate text-[10px] text-slate-400">pixelmart.preview / live-room</span>
                </div>
                <div className="p-5 sm:p-8">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500"><span>Studio sample</span><span style={{ color: preview.accent }}>● Live</span></div>
                  <div className="mt-8 max-w-lg">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: preview.accent }}>Made for your next idea</p>
                    <h3 className="mt-3 break-words font-display text-2xl font-bold leading-tight sm:text-4xl">{preview.headline || "Your headline goes here"}</h3>
                    <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">A real product preview you can shape together. Change the color, resize the canvas, or invite someone to join.</p>
                    <button type="button" className="mt-5 rounded-lg px-4 py-2 text-xs font-semibold text-white" style={{ backgroundColor: preview.accent }}>Explore the template <span aria-hidden="true">→</span></button>
                  </div>
                  <div className="mt-8 grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((item) => <div key={item} className="h-12 rounded-lg border border-black/5 bg-white/70" style={{ boxShadow: item === 0 ? `inset 0 2px 0 ${preview.accent}` : undefined }} />)}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-faint"><span>Edits are shared with everyone in this room</span><span className="flex shrink-0 items-center gap-1"><Activity size={12} className="text-success" /> Synced</span></div>
          </div>
        </div>
      )}
    </section>
  );
}