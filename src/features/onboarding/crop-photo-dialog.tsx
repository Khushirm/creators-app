"use client";

import { ImageIcon, WarningIcon } from "@phosphor-icons/react/dist/ssr";
import { useCallback, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";

import { cropToDataUrl } from "./crop-image";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
/** Design: 280px crop circle inside a 376px preview. */
const CROP_RATIO = 280 / 376;

interface CropPhotoDialogProps {
  /** Data URL of the picked image, or null when closed. */
  source: string | null;
  /** The picked file could not be read/decoded → "Upload failed" state. */
  failed: boolean;
  onCancel: () => void;
  onRetry: () => void;
  onSave: (avatar: string) => void;
  onDecodeError: () => void;
}

/** 3f — Crop Photo (After Upload) and Crop Photo — Upload Failed. */
export function CropPhotoDialog({ source, failed, onCancel, onRetry, onSave, onDecodeError }: CropPhotoDialogProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1.3);
  const [area, setArea] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);
  const [previewSize, setPreviewSize] = useState(376);
  const observerRef = useRef<ResizeObserver | null>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const open = Boolean(source) || failed;

  // Start each new photo from the default framing.
  const [lastSource, setLastSource] = useState(source);
  if (source !== lastSource) {
    setLastSource(source);
    if (source) {
      setCrop({ x: 0, y: 0 });
      setZoom(1.3);
      setArea(null);
      setSaving(false);
    }
  }

  // Callback ref: the preview mounts inside a portal after the dialog opens.
  const measurePreview = useCallback((el: HTMLDivElement | null) => {
    observerRef.current?.disconnect();
    if (!el) return;
    observerRef.current = new ResizeObserver(([entry]) => setPreviewSize(entry.contentRect.width));
    observerRef.current.observe(el);
  }, []);

  const onCropComplete = useCallback((_: Area, pixels: Area) => setArea(pixels), []);

  async function save() {
    if (!source || !area) return;
    setSaving(true);
    try {
      onSave(await cropToDataUrl(source, area));
    } catch {
      onDecodeError();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <DialogContent
        width={440}
        scrim="light"
        hideClose
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          primaryRef.current?.focus({ preventScroll: true });
        }}
        className="flex flex-col gap-6 rounded-4xl p-6 font-inter shadow-[0_12px_40px_0_rgb(0_0_0/0.25)] sm:p-8"
      >
        <div className="flex flex-col gap-3 text-center">
          <DialogTitle className="font-inter text-[22px] leading-[26.6px] font-bold text-fg">
            {failed ? "Upload failed" : "Crop your photo"}
          </DialogTitle>
          <DialogDescription className="font-inter text-[13px] leading-[15.7px] text-fg-secondary">
            {failed
              ? "Check your connection and try again."
              : "For best results, use a PNG or JPG image at least 300 × 300px."}
          </DialogDescription>
        </div>

        {failed ? (
          <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-xl bg-surface-warm">
            <span className="flex size-14 items-center justify-center rounded-full bg-white">
              <WarningIcon className="size-6 text-fg" aria-hidden="true" />
            </span>
            <span className="text-sm leading-[16.9px] font-medium text-fg">Upload failed</span>
          </div>
        ) : (
          source && (
            <>
              <div ref={measurePreview} className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#111]">
                <Cropper
                  image={source}
                  crop={crop}
                  zoom={zoom}
                  minZoom={MIN_ZOOM}
                  maxZoom={MAX_ZOOM}
                  aspect={1}
                  cropSize={{ width: previewSize * CROP_RATIO, height: previewSize * CROP_RATIO }}
                  cropShape="round"
                  showGrid={false}
                  objectFit="cover"
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                  mediaProps={{ onError: onDecodeError, alt: "Photo to crop" }}
                  style={{
                    cropAreaStyle: {
                      border: "2px solid #fff",
                      color: "rgba(0, 0, 0, 0.3)",
                    },
                  }}
                />
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - 0.2))}
                  className="rounded-sm text-fg-secondary hover:text-ink"
                >
                  <ImageIcon className="size-4" />
                </button>
                <Slider
                  aria-label="Zoom"
                  min={MIN_ZOOM}
                  max={MAX_ZOOM}
                  step={0.01}
                  value={[zoom]}
                  onValueChange={([z]) => setZoom(z)}
                />
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + 0.2))}
                  className="rounded-sm text-fg-secondary hover:text-ink"
                >
                  <ImageIcon className="size-5" />
                </button>
              </div>
            </>
          )
        )}

        <div className="grid grid-cols-[1fr_206px] items-center gap-4 max-[400px]:grid-cols-2">
          <Button variant="ghost" onClick={onCancel} className="h-12 font-inter text-sm font-normal text-fg-secondary">
            Cancel
          </Button>
          <Button
            ref={primaryRef}
            onClick={failed ? onRetry : save}
            loading={saving}
            disabled={!failed && !area}
            className="font-inter font-medium"
          >
            {failed ? "Try Again" : "Save Photo"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
