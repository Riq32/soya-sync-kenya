"use client";

import React, { Suspense, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Download, ShieldCheck } from "lucide-react";

interface BatchQrCardProps {
  batchId: string;
  poolName: string;
  foodGradeScore: number;
  contractHash: string;
}

function BatchQrCardContent({
  batchId,
  poolName,
  foodGradeScore,
  contractHash,
}: BatchQrCardProps) {
  const qrWrapperRef = useRef<HTMLDivElement | null>(null);
  const verificationUrl = `https://soyasync.ke/traceability/${batchId}`;

  function handleDownloadSvg() {
    const svg = qrWrapperRef.current?.querySelector("svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${batchId}-qr-passport.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="rounded-3xl border border-forest/15 bg-white p-6 text-center shadow-elevated">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-xs font-extrabold text-forest">
        <ShieldCheck className="h-3.5 w-3.5 text-agri" />
        <span>KS EAS 762 VERIFIED LOT</span>
      </div>

      <h2 className="mt-3 font-mono text-lg font-extrabold text-forest">
        {batchId}
      </h2>
      <p className="mt-0.5 text-xs text-muted">{poolName}</p>

      {/* Crisp Scannable QR Code */}
      <div
        ref={qrWrapperRef}
        className="mx-auto mt-5 inline-flex items-center justify-center rounded-2xl border-2 border-forest/10 bg-cream p-4"
      >
        <QRCodeSVG
          value={verificationUrl}
          size={184}
          bgColor="#F7F6EF"
          fgColor="#123D2B"
          level="M"
        />
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold text-agri-dark">
        <CheckCircle2 className="h-4 w-4" />
        <span>Quality Index: {foodGradeScore} / 100 (Grade 1 Pass)</span>
      </div>

      <div className="mt-4 rounded-xl bg-cream p-3 text-left">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
          Immutable Custody Digest
        </p>
        <p className="mt-1 truncate font-mono text-[11px] font-semibold text-forest">
          {contractHash}
        </p>
      </div>

      <button
        type="button"
        onClick={handleDownloadSvg}
        className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-forest-light"
      >
        <Download className="h-3.5 w-3.5 text-harvest" />
        <span>Download Bag Label QR (SVG)</span>
      </button>
    </div>
  );
}

export function BatchQrCard(props: BatchQrCardProps) {
  return (
    <Suspense
      fallback={
        <div className="h-104 animate-pulse rounded-3xl border border-forest/15 bg-white p-6 shadow-elevated" />
      }
    >
      <BatchQrCardContent {...props} />
    </Suspense>
  );
}