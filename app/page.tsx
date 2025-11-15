"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";

const buttonSegments = [
  {
    id: "icon",
    label: "",
    hint: "Call icon",
    accent: "from-rose-500 via-rose-500 to-rose-400",
    weight: 0.8,
    icon: true,
  },
  {
    id: "le",
    label: "LE",
    hint: "Left chunk",
    accent: "from-rose-600 via-rose-500 to-rose-400",
    weight: 1.2,
  },
  {
    id: "ave",
    label: "AVE",
    hint: "Middle chunk",
    accent: "from-rose-500 via-rose-400 to-orange-400",
    weight: 1.4,
  },
  {
    id: "call",
    label: "CALL",
    hint: "Right chunk",
    accent: "from-orange-400 via-amber-300 to-amber-200",
    weight: 1.2,
  },
] as const;

type SegmentDefinition = (typeof buttonSegments)[number];
type SegmentId = SegmentDefinition["id"];

const createPlacementState = () =>
  buttonSegments.reduce(
    (acc, segment) => {
      acc[segment.id] = false;
      return acc;
    },
    {} as Record<SegmentId, boolean>,
  );

const generateScatterPositions = () => {
  const map = {} as Record<SegmentId, { x: number; y: number }>;
  buttonSegments.forEach((segment, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const jitterX = Math.random() * 70 - 35;
    const jitterY = Math.random() * 40 - 20;
    map[segment.id] = {
      x: column * 170 + 32 + jitterX,
      y: row * 95 + 20 + jitterY,
    };
  });
  return map;
};

export default function Home() {
  const [placedSegments, setPlacedSegments] = useState<Record<SegmentId, boolean>>(
    createPlacementState,
  );
  const [scatterPositions, setScatterPositions] = useState<
    Record<SegmentId, { x: number; y: number }>
  >(generateScatterPositions);
  const [hasLeft, setHasLeft] = useState(false);
  const scatterAreaRef = useRef<HTMLDivElement | null>(null);
  const dropRefs = useRef<Record<SegmentId, HTMLDivElement | null>>(
    {} as Record<SegmentId, HTMLDivElement | null>,
  );

  const placedCount = useMemo(
    () => Object.values(placedSegments).filter(Boolean).length,
    [placedSegments],
  );
  const readyToLeave = placedCount === buttonSegments.length;
  const progress = (placedCount / buttonSegments.length) * 100;

  const handleDragEnd = useCallback(
    (
      segmentId: SegmentId,
      _event: MouseEvent | TouchEvent | PointerEvent,
      info: PanInfo,
    ) => {
      const dropNode = dropRefs.current[segmentId];
      if (!dropNode) return;
      const dropRect = dropNode.getBoundingClientRect();

      const dropCenter = {
        x: dropRect.left + dropRect.width / 2,
        y: dropRect.top + dropRect.height / 2,
      };
      const distance = Math.hypot(
        info.point.x - dropCenter.x,
        info.point.y - dropCenter.y,
      );
      const snapRadius = Math.max(dropRect.width, dropRect.height) * 0.6;

      if (distance < snapRadius) {
        setPlacedSegments((prev) => {
          if (prev[segmentId]) return prev;
          return { ...prev, [segmentId]: true };
        });
      }
    },
    [],
  );

  const resetPuzzle = useCallback(() => {
    setPlacedSegments(createPlacementState());
    setHasLeft(false);
    setScatterPositions(generateScatterPositions());
  }, []);

  const actionMessage = hasLeft
    ? "You ghosted the call. Respect."
    : readyToLeave
      ? "Button stabilized. Hit it to bail."
      : "Drag each glowing chunk into the silhouette above.";

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-rose-950 to-neutral-900 text-zinc-50">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-16">
        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.4em] text-rose-200/80">
          Hackathon transmission
        </div>
        <section className="w-full rounded-[32px] border border-white/10 bg-white/5 p-8 shadow-[0_20px_120px_rgba(244,63,94,0.25)] backdrop-blur">
          <div className="flex flex-col gap-10 lg:flex-row">
            <div className="flex flex-col gap-6 lg:max-w-sm">
              <p className="text-sm uppercase tracking-[0.3em] text-rose-300">
                Stand-up that never ends
              </p>
              <h1 className="text-4xl font-semibold leading-tight text-white">
                The boring leave button fell apart mid-call.
              </h1>
              <p className="text-base text-zinc-200">
                The only way out is to reconstruct the shards of the{" "}
                <span className="text-rose-200">Leave call</span> button. Drag
                every piece back into the silhouette, snap it together, and
                smash the rebuilt control before it panics again.
              </p>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-rose-200">
                  Escape protocol
                </p>
                <ul className="mt-3 space-y-2 text-sm text-zinc-200/80">
                  <li>↳ Drag each fragment into the outline above.</li>
                  <li>↳ Snap zones glow when you&apos;re close enough.</li>
                  <li>↳ Assemble all four to unlock the leave button.</li>
                </ul>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-6">
              <div className="rounded-[28px] border border-white/10 bg-black/40 p-5 shadow-[0_20px_90px_rgba(0,0,0,0.45)]">
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em]">
                  <span className="text-zinc-400">Segments locked</span>
                  <span className="text-rose-200">
                    {placedCount}/{buttonSegments.length}
                  </span>
                </div>

                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-400 via-rose-300 to-amber-200 transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="mt-4 text-sm text-zinc-300">{actionMessage}</p>

                <div className="relative mt-6">
                  <div className="flex w-full items-center gap-2 rounded-full border border-white/10 bg-white/10 px-2 py-2 backdrop-blur">
                    {buttonSegments.map((segment) => {
                      const isPlaced = placedSegments[segment.id];
                      return (
                        <div
                          key={segment.id}
                          ref={(node) => {
                            dropRefs.current[segment.id] = node;
                          }}
                          className={`relative flex h-16 flex-1 items-center justify-center rounded-full border px-1 transition-colors ${
                            isPlaced
                              ? "border-transparent"
                              : "border-dashed border-white/20 bg-white/5"
                          }`}
                          style={{ flex: segment.weight }}
                        >
                          <AnimatePresence mode="wait" initial={false}>
                            {isPlaced ? (
                              <motion.div
                                key="filled"
                                layout
                                className="w-full"
                                initial={{ opacity: 0.5, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ type: "spring", damping: 30 }}
                              >
                                <SegmentToken
                                  segment={segment}
                                  muted
                                  className="w-full"
                                />
                              </motion.div>
                            ) : (
                              <motion.span
                                key="hint"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.6 }}
                                exit={{ opacity: 0 }}
                                className="text-[10px] uppercase tracking-[0.4em] text-white/60"
                              >
                                {segment.hint}
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                  <AnimatePresence>
                    {readyToLeave && !hasLeft && (
                      <motion.button
                        key="leave"
                        onClick={() => setHasLeft(true)}
                        className="absolute inset-1 flex items-center justify-center gap-3 rounded-full bg-gradient-to-r from-rose-500 via-rose-500 to-orange-400 text-base font-semibold uppercase tracking-[0.2em] text-white shadow-[0_20px_80px_rgba(244,63,94,0.55)] transition hover:scale-[1.01]"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                      >
                        <PhoneIcon />
                        Leave call
                      </motion.button>
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {hasLeft && (
                      <motion.div
                        key="left"
                        className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-full bg-black/80 text-center text-sm text-zinc-200"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <p className="text-lg font-semibold text-rose-200">
                          You actually left.
                        </p>
                        <p className="text-zinc-400">
                          Everyone heard the dramatic exit music.
                        </p>
                        <button
                          onClick={resetPuzzle}
                          className="rounded-full border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white transition hover:bg-white/10"
                        >
                          Reassemble again
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-black/30 p-5 shadow-[0_15px_60px_rgba(0,0,0,0.4)]">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs uppercase tracking-[0.3em] text-zinc-400">
                  <span>Fragments on the loose</span>
                  <button
                    onClick={resetPuzzle}
                    className="rounded-full border border-white/20 px-3 py-1 text-[10px] font-semibold tracking-[0.3em] text-white transition hover:bg-white/10"
                  >
                    Reset
                  </button>
                </div>

                <p className="mt-3 text-sm text-zinc-300">
                  Drag the bright shards anywhere inside the play area. They snap
                  into place when their center crosses the ghost outline.
                </p>

                <div
                  ref={scatterAreaRef}
                  className="relative mt-4 h-[280px] w-full overflow-hidden rounded-3xl border border-dashed border-white/15 bg-gradient-to-br from-zinc-900/80 via-rose-950/40 to-zinc-950/80"
                >
                  <div className="pointer-events-none absolute inset-x-0 top-4 text-center text-[11px] uppercase tracking-[0.5em] text-white/30">
                    grab &amp; drag
                  </div>

                  {buttonSegments
                    .filter((segment) => !placedSegments[segment.id])
                    .map((segment) => {
                      const coords = scatterPositions[segment.id];
                      const style: CSSProperties = {
                        left: coords?.x ?? 0,
                        top: coords?.y ?? 0,
                      };
                      return (
                        <motion.div
                          key={segment.id}
                          drag
                          dragConstraints={scatterAreaRef}
                          dragElastic={0.2}
                          dragMomentum={false}
                          whileDrag={{ scale: 1.05, rotate: 1 }}
                          onDragEnd={(event, info) =>
                            handleDragEnd(segment.id, event, info)
                          }
                          className="absolute cursor-grab active:cursor-grabbing"
                          style={style as CSSProperties}
                        >
                          <SegmentToken segment={segment} />
                        </motion.div>
                      );
                    })}

                  {buttonSegments.every((segment) => placedSegments[segment.id]) && (
                    <div className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-[0.4em] text-white/30">
                      All shards accounted for.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function SegmentToken({
  segment,
  className = "",
  muted,
}: {
  segment: SegmentDefinition;
  className?: string;
  muted?: boolean;
}) {
  return (
    <div
      className={`flex h-12 min-w-[5rem] select-none items-center justify-center gap-2 rounded-full bg-gradient-to-r ${segment.accent} px-5 text-xs font-semibold uppercase tracking-[0.35em] text-white ${
        muted
          ? "shadow-[0_8px_30px_rgba(244,63,94,0.25)]"
          : "shadow-[0_20px_55px_rgba(244,63,94,0.45)]"
      } ${className}`}
    >
      {segment.icon && (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white">
          <PhoneIcon />
        </span>
      )}
      {segment.label && <span>{segment.label}</span>}
    </div>
  );
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5.4 3.6 8.9 4a2 2 0 0 1 1.8 1.5l.6 2.6a2 2 0 0 1-.5 1.8l-1.3 1.3a9.5 9.5 0 0 0 4.7 4.7l1.3-1.3a2 2 0 0 1 1.8-.5l2.6.6a2 2 0 0 1 1.5 1.8l.3 3.5a2 2 0 0 1-1.9 2.1A16.9 16.9 0 0 1 1.9 7.4 2 2 0 0 1 4 5.5z"
      />
    </svg>
  );
}
