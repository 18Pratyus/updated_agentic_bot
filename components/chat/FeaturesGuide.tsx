"use client";

/**
 * The Features Guide — an overview of what makes this assistant different,
 * and a click-by-click tour of each capability.
 *
 * Nothing about a chat box announces that it can drive a browser or read your
 * documents, so a first-time user has no reason to look. This is what tells
 * them, in the two places it matters: what changes for them (the overview),
 * and exactly which control to press (the tour).
 *
 * The tour is a slideshow of pre-annotated screenshots, NOT a live overlay
 * that highlights real elements on the page. That is a deliberate trade: an
 * overlay has to find its target at runtime and breaks silently whenever the
 * UI moves, while an image keeps working and can be re-shot in seconds.
 */

import Image from "next/image";
import { useEffect, useState } from "react";
import { FEATURES, type Feature } from "@/lib/types/features-guide";

export function FeaturesGuide({ onClose }: { onClose: () => void }) {
  // null = the overview. A feature = its tour, at stepIndex.
  const [tour, setTour] = useState<Feature | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  // The screenshot being viewed full size, if any.
  const [zoomed, setZoomed] = useState<string | null>(null);

  // Escape backs out one level rather than closing outright, so someone deep
  // in a tour is not thrown all the way out by one keypress.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (zoomed) {
        setZoomed(null);
      } else if (tour) {
        setTour(null);
        setStepIndex(0);
      } else {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tour, zoomed, onClose]);

  function startTour(feature: Feature) {
    setTour(feature);
    setStepIndex(0);
  }

  function exitTour() {
    setTour(null);
    setStepIndex(0);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Features guide"
      // Only a click on the backdrop itself closes — a click that started
      // inside the panel and drifted out should not dismiss the dialog.
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
        {tour ? (
          <TourView
            feature={tour}
            stepIndex={stepIndex}
            onStepChange={setStepIndex}
            onExit={exitTour}
            onClose={onClose}
            onZoom={setZoomed}
          />
        ) : (
          <Overview onStartTour={startTour} onClose={onClose} />
        )}
      </div>

      {zoomed && <ZoomedScreenshot src={zoomed} onClose={() => setZoomed(null)} />}
    </div>
  );
}

/** One screenshot at full size, over everything else. Click anywhere to dismiss. */
function ZoomedScreenshot({ src, onClose }: { src: string; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Screenshot, full size"
      // Stops the click from also reaching the guide's backdrop behind it,
      // which would close the whole guide instead of just this image.
      onMouseDown={(event) => {
        event.stopPropagation();
        onClose();
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element --
          plain img on purpose: this is shown at whatever size the viewport
          allows, so there is no width/height to hand next/image, and the file
          is already local and correctly sized. */}
      <img
        src={src}
        alt="Screenshot, full size"
        className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
      />
      <span className="pointer-events-none absolute bottom-6 text-xs text-white/70">
        Click anywhere to close
      </span>
    </div>
  );
}

function Overview({
  onStartTour,
  onClose,
}: {
  onStartTour: (feature: Feature) => void;
  onClose: () => void;
}) {
  return (
    <>
      <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-6 py-5">
        <div>
          <h2 className="text-lg font-semibold text-foreground">What this assistant can do</h2>
          <p className="mt-1 text-sm text-muted">
            Two things a normal chat box cannot. Take the tour and try them in about a minute.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-md px-2 py-1 text-sm text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          Close
        </button>
      </header>

      <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
        {FEATURES.map((feature) => (
          <article
            key={feature.id}
            className="rounded-xl border border-border p-5 transition-colors hover:border-accent/50"
          >
            <div className="flex items-baseline gap-2">
              <span aria-hidden className="text-lg">
                {feature.icon}
              </span>
              <h3 className="text-base font-semibold text-foreground">{feature.name}</h3>
              <span className="text-xs font-medium text-accent">{feature.tagline}</span>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-muted">{feature.pitch}</p>

            <ul className="mt-3.5 flex flex-col gap-1.5">
              {feature.highlights.map((highlight) => (
                <li key={highlight} className="flex gap-2 text-sm text-foreground">
                  <span aria-hidden className="text-accent">
                    ✓
                  </span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => onStartTour(feature)}
              className="mt-4 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              Take the tour
              <span aria-hidden className="ml-1.5">
                →
              </span>
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

function TourView({
  feature,
  stepIndex,
  onStepChange,
  onExit,
  onClose,
  onZoom,
}: {
  feature: Feature;
  stepIndex: number;
  onStepChange: (next: number) => void;
  onExit: () => void;
  onClose: () => void;
  onZoom: (src: string) => void;
}) {
  const step = feature.steps[stepIndex];
  const isLast = stepIndex === feature.steps.length - 1;

  return (
    <>
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div className="flex items-baseline gap-2">
          <span aria-hidden>{feature.icon}</span>
          <h2 className="text-sm font-semibold text-foreground">{feature.name}</h2>
          <span className="text-xs text-muted">
            Step {stepIndex + 1} of {feature.steps.length}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-md px-2 py-1 text-sm text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          Close
        </button>
      </header>

      {/* Progress. Segments rather than one bar so the number of steps left is
          readable at a glance, without counting. */}
      <div className="flex shrink-0 gap-1 px-6 pt-4">
        {feature.steps.map((_, index) => (
          <span
            key={index}
            className={`h-1 flex-1 rounded-full transition-colors ${
              index <= stepIndex ? "bg-accent" : "bg-border"
            }`}
          />
        ))}
      </div>

      <div className="flex flex-col gap-3 overflow-y-auto px-6 py-4">
        <h3 className="text-base font-semibold text-foreground">{step.title}</h3>
        <p className="text-sm leading-relaxed text-muted">{step.body}</p>

        {step.image && step.width && step.height && (
          <button
            type="button"
            onClick={() => onZoom(step.image!)}
            title="Click to view full size"
            className="group relative mt-1 overflow-hidden rounded-lg border border-border bg-surface-hover p-2 transition-colors hover:border-accent"
          >
            <Image
              src={step.image}
              alt={step.title}
              width={step.width}
              height={step.height}
              // object-contain inside a capped height: the WHOLE screenshot
              // stays visible, arrow included. Cropping to fill would cut off
              // the very thing the arrow points at, and letting a 780px-tall
              // image run at full width pushes the Next button off screen.
              className="mx-auto max-h-[220px] w-auto object-contain"
              // Local, already-sized screenshots — optimizing buys nothing.
              unoptimized
              priority={stepIndex === 0}
            />
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-md bg-foreground/80 px-2 py-1 text-[10px] font-medium text-background opacity-0 transition-opacity group-hover:opacity-100">
              Click to enlarge
            </span>
          </button>
        )}
      </div>

      <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-border px-6 py-4">
        <button
          type="button"
          onClick={onExit}
          className="text-sm text-muted transition-colors hover:text-foreground"
        >
          ← All features
        </button>

        <div className="flex items-center gap-2">
          {stepIndex > 0 && (
            <button
              type="button"
              onClick={() => onStepChange(stepIndex - 1)}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={() => (isLast ? onClose() : onStepChange(stepIndex + 1))}
            className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            {isLast ? "Try it now" : "Next"}
          </button>
        </div>
      </footer>
    </>
  );
}
