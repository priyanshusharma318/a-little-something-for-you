"use client";

import { useEffect, useRef } from "react";

interface CountdownControllerProps {
  isMidnightReached: boolean;
  hasTriggeredOnce: boolean;
  isPreviewOverride: boolean;
  onTriggerBeyondReality: () => void;
}

/**
 * Connects directly to the existing IST countdown timer state (`remaining.totalMs <= 0`).
 * Fires `onTriggerBeyondReality` automatically and strictly ONCE when the countdown completes,
 * without creating a second countdown or re-triggering on refresh once marked complete.
 */
export function CountdownController({
  isMidnightReached,
  hasTriggeredOnce,
  isPreviewOverride,
  onTriggerBeyondReality,
}: CountdownControllerProps) {
  const firedRef = useRef(false);

  useEffect(() => {
    if (isPreviewOverride) return;
    if (!isMidnightReached || hasTriggeredOnce || firedRef.current) return;

    firedRef.current = true;
    onTriggerBeyondReality();
  }, [isMidnightReached, hasTriggeredOnce, isPreviewOverride, onTriggerBeyondReality]);

  return null;
}
