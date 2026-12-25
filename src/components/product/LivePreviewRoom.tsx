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

