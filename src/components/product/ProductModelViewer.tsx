"use client";

import { useEffect, useState } from "react";
import { Box, Smartphone } from "lucide-react";

interface ProductModelViewerProps {
  modelUrl: string;
  productName: string;
}

export function ProductModelViewer({
  modelUrl,
  productName,
}: ProductModelViewerProps) {
  const [viewerReady, setViewerReady] = useState(false);

  useEffect(() => {
    let active = true;
    import("@google/model-viewer")
      .then(() => {
        if (active) setViewerReady(true);
      })
      .catch((error: unknown) => {
        console.error("Failed to load @google/model-viewer:", error);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div id="viewer-3d" className="border border-charcoal/15 bg-beige/30 p-6 sm:p-10">
      <div className="flex flex-col justify-between gap-4 border-b border-charcoal/12 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 border border-charcoal/20 bg-ivory px-3 py-1 text-[11px] font-sans uppercase tracking-[0.18em] text-olive">
            <Box className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>3D / AR Preview (Demo)</span>
          </div>
          <h2 className="mt-4 font-display text-3xl text-charcoal">
            Spatial Scale Inspection
          </h2>
          <p className="mt-2 max-w-xl text-sm text-charcoal/75">
            Drag to orbit, scroll to zoom, or open AR on supported mobile browsers. This{" "}
            <strong className="font-medium text-charcoal">Demo</strong> preview renders a
            representative architectural walnut-and-brass form for {productName}.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-walnut">
          <Smartphone className="h-4 w-4" strokeWidth={1.5} />
          WebXR / Scene Viewer Ready
        </span>
      </div>

      <div className="relative mt-6 h-[360px] w-full bg-ivory sm:h-[440px]">
        {viewerReady ? (
          <model-viewer
            src={modelUrl}
            alt={`Interactive 3D demo model for ${productName}`}
            ar
            ar-modes="webxr scene-viewer quick-look"
            camera-controls
            auto-rotate
            shadow-intensity="1"
            exposure="0.95"
            touch-action="pan-y"
            style={{ width: "100%", height: "100%", backgroundColor: "#F6F1E9" }}
          >
            <button
              type="button"
              slot="ar-button"
              className="absolute bottom-4 right-4 min-h-[44px] border border-charcoal bg-charcoal px-5 text-xs font-sans uppercase tracking-[0.16em] text-ivory hover:bg-walnut cursor-pointer"
            >
              View in Your Room (AR Demo)
            </button>
          </model-viewer>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-[0.18em] text-charcoal/65">
            Initializing 3D Architectural Canvas...
          </div>
        )}
      </div>
    </div>
  );
}
