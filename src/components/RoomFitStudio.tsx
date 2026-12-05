import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, MessageCircle, Ruler, ShieldAlert } from 'lucide-react';
import { buildWhatsAppLink, EstimatorCategoryId } from '../utils/estimator';
import {
  calculateRoomFit,
  ROOM_BLUEPRINT_PRESETS,
  RoomBlueprintPresetId,
} from '../utils/roomFit';

interface RoomFitStudioProps {
  onLoadIntoEstimator: (
    category: EstimatorCategoryId,
    dimensions: { lengthFt: number; depthFt: number }
  ) => void;
  onOpenBooking: (context?: string) => void;
  embedded?: boolean;
}

const PRESET_ORDER: RoomBlueprintPresetId[] = ['living-sofa', 'master-bed', 'dining-alcove'];

export function RoomFitStudio({
  onLoadIntoEstimator,
  onOpenBooking,
  embedded = false,
}: RoomFitStudioProps) {
  const [presetId, setPresetId] = useState<RoomBlueprintPresetId>('living-sofa');
  const [roomWidthFt, setRoomWidthFt] = useState<number>(12);
  const [roomLengthFt, setRoomLengthFt] = useState<number>(15);
  const [itemWidthFt, setItemWidthFt] = useState<number>(7.0);
  const [itemDepthFt, setItemDepthFt] = useState<number>(3.0);
  const [serviceLiftHeightFt, setServiceLiftHeightFt] = useState<number>(7.0);

  const activePreset = ROOM_BLUEPRINT_PRESETS[presetId];

  const handleSelectPreset = (nextId: RoomBlueprintPresetId) => {
    const next = ROOM_BLUEPRINT_PRESETS[nextId];
    setPresetId(nextId);
    setRoomWidthFt(next.defaultRoomW);
    setRoomLengthFt(next.defaultRoomL);
    setItemWidthFt(next.defaultItemW);
    setItemDepthFt(next.defaultItemD);
  };

  const fit = useMemo(
    () =>
      calculateRoomFit({
        presetId,
        roomWidthFt,
        roomLengthFt,
        itemWidthFt,
        itemDepthFt,
        serviceLiftHeightFt,
      }),
    [presetId, roomWidthFt, roomLengthFt, itemWidthFt, itemDepthFt, serviceLiftHeightFt]
  );

  // Blueprint SVG coordinate scaling (inside 420x320 drafting box)
  const drawAreaW = 320;
  const drawAreaH = 230;
  const pxPerFt = Math.min(drawAreaW / roomWidthFt, drawAreaH / roomLengthFt);
  const svgRoomW = Math.round(roomWidthFt * pxPerFt);
  const svgRoomH = Math.round(roomLengthFt * pxPerFt);
  const svgRoomX = Math.round((420 - svgRoomW) / 2);
  const svgRoomY = Math.round((320 - svgRoomH) / 2);

  const svgItemW = Math.min(svgRoomW - 8, Math.round(itemWidthFt * pxPerFt));
  const svgItemH = Math.min(svgRoomH - 8, Math.round(itemDepthFt * pxPerFt));
  const svgItemX = Math.round(svgRoomX + (svgRoomW - svgItemW) / 2);
  const svgItemY = Math.round(svgRoomY + Math.max(8, Math.round(0.45 * pxPerFt)));

  const whatsappUrl = buildWhatsAppLink(
    `Namaste Ramesh ji, I checked my room blueprint on Shreeji's Wood:\n` +
      `• Room: ${activePreset.label} (${roomWidthFt} ft × ${roomLengthFt} ft)\n` +
      `• Piece Size: ${itemWidthFt.toFixed(1)} ft × ${itemDepthFt.toFixed(1)} ft (${activePreset.furnitureName})\n` +
      `• Walkway Clearance: ${fit.sideClearanceEachFt} ft sides · ${fit.frontClearanceFt} ft front\n` +
      `• Lift Check: ${serviceLiftHeightFt.toFixed(1)} ft cab (${fit.liftStatus === 'single-piece' ? 'Single-piece pass' : 'Knockdown mortise frame recommended'})\n` +
      `Can we schedule a free doorstep measurement?`
  );

  const presetTabs = (
    <div
      role="tablist"
      aria-label="Room Blueprint Presets"
      className="flex flex-wrap items-center gap-6 border-b border-[#DFD8CB] dark:border-white/10 pb-2"
    >
      {PRESET_ORDER.map((id) => {
        const p = ROOM_BLUEPRINT_PRESETS[id];
        const active = id === presetId;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            data-testid={`roomfit-preset-${id}`}
            onClick={() => handleSelectPreset(id)}
            className={`text-xs sm:text-sm font-medium pb-2 -mb-[9px] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? 'border-[#8C6937] dark:border-[#D6B47C] text-[#141210] dark:text-[#F4F1EA]'
                : 'border-transparent text-[#6B6257] dark:text-[#9E9589] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
            }`}
          >
            {p.label.split(' · ')[0]}
          </button>
        );
      })}
    </div>
  );

  const content = (
    <>
      {!embedded ? (
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-[#8C6937] dark:text-[#D2AF76] mb-3">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>MMR High-Rise Architectural Fit &amp; Lift-Clearance Check</span>
            </p>
            <h2
              id="room-fit-heading"
              className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em] text-[#141210] dark:text-[#F2EFE9] leading-[1.06]"
            >
              Verify walkways and lift entry{' '}
              <span className="italic font-light text-[#8C6937] dark:text-[#D6B47C]">
                before we cut a single plank.
              </span>
            </h2>
          </div>

          {presetTabs}
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          {presetTabs}
          <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#736B60] dark:text-[#9E9589]">
            Live 1:40 Scale · Lift Diagonal &amp; Walkway Audit
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* LEFT 5 COLS: DIMENSION CONTROLS & ERGONOMIC VERDICT */}
        <div className="lg:col-span-5 bg-[#FCFBF8] dark:bg-[#171512] border border-[#E2DBD0] dark:border-[#26221C] rounded-[2px] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#ECE4D8] dark:border-[#2E2A24]">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F1C18] dark:text-[#F0ECE4]">
                <Ruler className="w-3.5 h-3.5 text-[#8C6937] dark:text-[#D6B47C]" aria-hidden="true" />
                <span>Your Flat &amp; Piece Dimensions</span>
              </span>
                <span className="font-mono text-[11px] text-[#6B6257] dark:text-[#ABA396] tabular-nums">
                  {activePreset.furnitureName}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="rf-room-w" className="text-[#5A534A] dark:text-[#BDB5A8]">
                      Room Width
                    </label>
                    <span className="font-mono font-medium tabular-nums">{roomWidthFt} ft</span>
                  </div>
                  <input
                    id="rf-room-w"
                    type="range"
                    min={8}
                    max={20}
                    step={0.5}
                    value={roomWidthFt}
                    onChange={(e) => setRoomWidthFt(Number(e.target.value))}
                    className="w-full wood-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="rf-room-l" className="text-[#5A534A] dark:text-[#BDB5A8]">
                      Room Length
                    </label>
                    <span className="font-mono font-medium tabular-nums">{roomLengthFt} ft</span>
                  </div>
                  <input
                    id="rf-room-l"
                    type="range"
                    min={9}
                    max={22}
                    step={0.5}
                    value={roomLengthFt}
                    onChange={(e) => setRoomLengthFt(Number(e.target.value))}
                    className="w-full wood-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="rf-item-w" className="text-[#5A534A] dark:text-[#BDB5A8]">
                      Piece Width
                    </label>
                    <span className="font-mono font-medium tabular-nums">
                      {itemWidthFt.toFixed(1)} ft
                    </span>
                  </div>
                  <input
                    id="rf-item-w"
                    type="range"
                    min={activePreset.minItemW}
                    max={activePreset.maxItemW}
                    step={0.5}
                    value={itemWidthFt}
                    onChange={(e) => setItemWidthFt(Number(e.target.value))}
                    className="w-full wood-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="rf-item-d" className="text-[#5A534A] dark:text-[#BDB5A8]">
                      Piece Depth
                    </label>
                    <span className="font-mono font-medium tabular-nums">
                      {itemDepthFt.toFixed(1)} ft
                    </span>
                  </div>
                  <input
                    id="rf-item-d"
                    type="range"
                    min={activePreset.minItemD}
                    max={activePreset.maxItemD}
                    step={0.2}
                    value={itemDepthFt}
                    onChange={(e) => setItemDepthFt(Number(e.target.value))}
                    className="w-full wood-slider"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[#ECE4D8] dark:border-[#2E2A24]">
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="rf-lift-h" className="text-[#5A534A] dark:text-[#BDB5A8]">
                    Apartment Lift Height
                  </label>
                  <span className="font-mono font-medium tabular-nums">
                    {serviceLiftHeightFt.toFixed(1)} ft ({fit.liftDiagonalFt} ft diag.)
                  </span>
                </div>
                <input
                  id="rf-lift-h"
                  type="range"
                  min={6.5}
                  max={8.5}
                  step={0.1}
                  value={serviceLiftHeightFt}
                  onChange={(e) => setServiceLiftHeightFt(Number(e.target.value))}
                  className="w-full wood-slider"
                />
              </div>

              {/* Ergonomic & Lift Verdict */}
              <div
                data-testid="roomfit-verdict"
                data-status={fit.ergonomicStatus}
                className="p-4 rounded-[2px] bg-[#F4F1EA] dark:bg-[#110F0D] border border-[#DFD8CB] dark:border-white/10 space-y-2.5"
              >
                <div className="flex items-start gap-2.5">
                  {fit.ergonomicStatus === 'tight' ? (
                    <ShieldAlert className="w-4 h-4 text-[#8C6937] dark:text-[#D6B47C] shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#4D6B42] dark:text-[#8EB57E] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div>
                    <p className="text-xs font-semibold text-[#1F1C18] dark:text-[#FAF8F3]">
                      {fit.ergonomicHeadline}
                    </p>
                    <p className="text-xs text-[#5A534A] dark:text-[#BDB5A8] leading-relaxed mt-1">
                      {fit.ergonomicAdvice}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] font-mono text-[#6B6257] dark:text-[#ABA396] pt-2 border-t border-[#E5DDD0] dark:border-[#2A251F]">
                  Lift Entry: {fit.liftAdvice}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                data-testid="roomfit-load-estimator"
                onClick={() =>
                  onLoadIntoEstimator(activePreset.estimatorCategory, {
                    lengthFt: Number(itemWidthFt.toFixed(1)),
                    depthFt: Number(itemDepthFt.toFixed(1)),
                  })
                }
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Price {itemWidthFt.toFixed(1)}×{itemDepthFt.toFixed(1)} ft Build</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-[2px] border border-[#D8D1C4] dark:border-[#302B24] text-[11px] font-mono tracking-[0.06em] uppercase text-[#141210] dark:text-[#F2EFE9] hover:border-[#8C6937] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#1F7A44] dark:text-[#5CC281]" aria-hidden="true" />
                <span>WhatsApp Plan</span>
              </a>
            </div>
          </div>

          {/* RIGHT 7 COLS: LIVE ARCHITECTURAL 1:40 DRAFTING BLUEPRINT CANVAS */}
          <div className="lg:col-span-7 rounded-[2px] bg-[#110F0D] text-[#F4F1EA] border border-white/12 p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <p className="font-mono text-[11px] text-[#E8B178]">
                  ARCHITECTURAL FLOOR PLAN · SCALE 1:40
                </p>
                <p className="text-xs text-[#BDB4A7] mt-0.5">
                  Live solid-timber footprint &amp; walkway clearance diagram
                </p>
              </div>
              <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
                <span className="text-[#D4CCC0]">Footprint: {fit.footprintPercent}%</span>
                <span className="text-[#8EB57E]">
                  Walkway: {fit.sideClearanceEachFt} ft sides
                </span>
              </div>
            </div>

            {/* Crisp Vector Architectural Blueprint */}
            <div className="my-5 flex-1 flex items-center justify-center">
              <svg
                viewBox="0 0 420 320"
                role="img"
                aria-label={`Architectural scale plan showing a ${itemWidthFt} by ${itemDepthFt} foot ${activePreset.furnitureName} inside a ${roomWidthFt} by ${roomLengthFt} foot room`}
                className="w-full max-w-[520px] h-auto"
              >
                <defs>
                  <pattern id="draftGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path
                      d="M 20 0 L 0 0 0 20"
                      fill="none"
                      stroke="rgba(232,177,120,0.09)"
                      strokeWidth="0.7"
                    />
                  </pattern>
                </defs>

                {/* Drafting Grid Background */}
                <rect x="0" y="0" width="420" height="320" rx="6" fill="url(#draftGrid)" />

                {/* Room Outer Walls */}
                <rect
                  x={svgRoomX}
                  y={svgRoomY}
                  width={svgRoomW}
                  height={svgRoomH}
                  fill="rgba(250,248,243,0.03)"
                  stroke="#E8B178"
                  strokeWidth="2"
                />

                {/* Top Wall Dimension Label */}
                <text
                  x={svgRoomX + svgRoomW / 2}
                  y={svgRoomY - 10}
                  textAnchor="middle"
                  fill="#D4CCC0"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  ROOM WIDTH: {roomWidthFt} ft
                </text>

                {/* Left Wall Dimension Label */}
                <text
                  x={svgRoomX - 12}
                  y={svgRoomY + svgRoomH / 2}
                  textAnchor="middle"
                  fill="#D4CCC0"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  transform={`rotate(-90 ${svgRoomX - 12} ${svgRoomY + svgRoomH / 2})`}
                >
                  LENGTH: {roomLengthFt} ft
                </text>

                {/* Subtle Apartment Door Swing Arc (Bottom-Right Corner) */}
                <path
                  d={`M ${svgRoomX + svgRoomW - 34} ${svgRoomY + svgRoomH} A 34 34 0 0 1 ${svgRoomX + svgRoomW} ${svgRoomY + svgRoomH - 34}`}
                  fill="none"
                  stroke="rgba(212,204,192,0.4)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />

                {/* Solid Wood Furniture Piece Footprint */}
                <rect
                  x={svgItemX}
                  y={svgItemY}
                  width={svgItemW}
                  height={svgItemH}
                  rx="3"
                  fill="rgba(200,121,42,0.28)"
                  stroke="#F2B872"
                  strokeWidth="1.8"
                />

                {/* Subtle Wood Grain Lines Inside Piece */}
                <line
                  x1={svgItemX + 8}
                  y1={svgItemY + svgItemH * 0.35}
                  x2={svgItemX + svgItemW - 8}
                  y2={svgItemY + svgItemH * 0.35}
                  stroke="rgba(242,184,114,0.35)"
                  strokeWidth="0.9"
                />
                <line
                  x1={svgItemX + 8}
                  y1={svgItemY + svgItemH * 0.68}
                  x2={svgItemX + svgItemW - 8}
                  y2={svgItemY + svgItemH * 0.68}
                  stroke="rgba(242,184,114,0.35)"
                  strokeWidth="0.9"
                />

                {/* Piece Dimensions Centered */}
                <text
                  x={svgItemX + svgItemW / 2}
                  y={svgItemY + svgItemH / 2 + 4}
                  textAnchor="middle"
                  fill="#FAF8F3"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {itemWidthFt.toFixed(1)} × {itemDepthFt.toFixed(1)} ft
                </text>

                {/* Front Walkway Clearance Guide Line */}
                <line
                  x1={svgItemX + svgItemW / 2}
                  y1={svgItemY + svgItemH + 3}
                  x2={svgItemX + svgItemW / 2}
                  y2={svgRoomY + svgRoomH - 3}
                  stroke="#8EB57E"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <text
                  x={svgItemX + svgItemW / 2 + 8}
                  y={Math.min(
                    svgRoomY + svgRoomH - 12,
                    svgItemY + svgItemH + (svgRoomY + svgRoomH - (svgItemY + svgItemH)) / 2 + 4
                  )}
                  fill="#8EB57E"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {fit.frontClearanceFt} ft clear
                </text>
              </svg>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#BDB4A7]">
              <span>Includes wall skirting, pillar offset &amp; switchboard audit on site.</span>
              <button
                type="button"
                onClick={() =>
                  onOpenBooking(
                    `Doorstep Laser Measurement (${activePreset.label} · ${roomWidthFt}×${roomLengthFt} ft)`
                  )
                }
                className="font-medium text-[#E8B178] hover:underline underline-offset-4 cursor-pointer"
              >
                Book Free Carpenter Measurement →
              </button>
            </div>
          </div>
        </div>
      </>
  );

  if (embedded) return content;

  return (
    <section
      id="room-fit-blueprint"
      aria-labelledby="room-fit-heading"
      className="py-24 sm:py-32 bg-[#ECE7DE] dark:bg-[#12100D] border-t border-[#DFD8CB] dark:border-[#24201B]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">{content}</div>
    </section>
  );
}
