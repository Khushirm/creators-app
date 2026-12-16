"use client";

import {
  MicrophoneIcon,
  MicrophoneSlashIcon,
  VideoCameraIcon,
  VideoCameraSlashIcon,
} from "@phosphor-icons/react/dist/ssr";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { useAuthStore } from "@/stores/auth-store";
import { useBookingsStore } from "@/stores/bookings-store";
import { useNow } from "@/stores/demo-clock";

import { callTiming } from "./call-state";
import { callTypeLabel, formatDuration } from "./format";
import type { UpcomingCall } from "./model";
import { useLobby } from "./lobby-store";

/**
 * Pre-call lobby ("Check your camera and mic in the lobby…"). Video calling itself is outside
 * this prototype, so joining confirms with a toast.
 */
export function CallLobby() {
  const callId = useLobby((s) => s.callId);
  const call = useBookingsStore((s) => s.upcoming.find((c) => c.id === callId) ?? null);
  // Keyed so the camera/mic toggles reset for each call.
  return call ? <LobbyDialog key={call.id} call={call} /> : null;
}

function LobbyDialog({ call }: { call: UpcomingCall }) {
  const close = useLobby((s) => s.close);
  const profile = useAuthStore((s) => s.profile);
  const now = useNow(1000);
  const [camera, setCamera] = useState(true);
  const [mic, setMic] = useState(true);

  const timing = callTiming(call, now);
  const first = call.person.name.split(" ")[0];
  const isVideo = call.type === "video";

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent width={520} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 pr-10">
          <DialogTitle className="text-[19px] leading-[24.7px] font-semibold">Lobby · {call.person.name}</DialogTitle>
          <DialogDescription className="text-[13px] leading-[16.9px]">
            {callTypeLabel(call.type)} · {call.durationMin} min ·{" "}
            {timing.phase === "live" ? `${first} is waiting for you` : `Starts in ${formatDuration(timing.msToStart)}`}
          </DialogDescription>
        </div>

        <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-ink">
          {isVideo && camera ? (
            profile?.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element -- local data URL avatar as a camera stand-in
              <img src={profile.avatar} alt="" className="size-28 rounded-full object-cover ring-4 ring-white/10" />
            ) : (
              <span className="text-sm text-fg-on-dark">Camera preview</span>
            )
          ) : (
            <span className="flex flex-col items-center gap-2 text-sm text-fg-on-dark">
              <VideoCameraSlashIcon className="size-6" aria-hidden="true" />
              {isVideo ? "Camera is off" : "Voice call — camera not needed"}
            </span>
          )}
          <span className="absolute bottom-3 left-3 rounded-md bg-black/50 px-2 py-1 text-[11px] font-medium text-white">
            You
          </span>
          <div className="absolute right-3 bottom-3 flex gap-2">
            <LobbyToggle
              on={mic}
              onClick={() => setMic((v) => !v)}
              label={mic ? "Mute microphone" : "Unmute microphone"}
            >
              {mic ? <MicrophoneIcon className="size-4" /> : <MicrophoneSlashIcon className="size-4" />}
            </LobbyToggle>
            {isVideo && (
              <LobbyToggle
                on={camera}
                onClick={() => setCamera((v) => !v)}
                label={camera ? "Turn camera off" : "Turn camera on"}
              >
                {camera ? <VideoCameraIcon className="size-4" /> : <VideoCameraSlashIcon className="size-4" />}
              </LobbyToggle>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" size="md" onClick={close}>
            Not yet
          </Button>
          <Button
            variant={timing.phase === "live" ? "danger" : "primary"}
            size="md"
            disabled={timing.phase === "scheduled" || timing.phase === "ended"}
            onClick={() => {
              close();
              toast.neutral(`Joining your call with ${first}… (video calling is simulated in this demo)`);
            }}
          >
            {timing.phase === "live" ? "Join now" : "Join call"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function LobbyToggle({
  on,
  onClick,
  label,
  children,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={!on}
      className={cn(
        "flex size-9 items-center justify-center rounded-full transition-colors",
        on ? "bg-white/15 text-white hover:bg-white/25" : "bg-danger-button text-white hover:bg-[#c83c3c]",
      )}
    >
      {children}
    </button>
  );
}
