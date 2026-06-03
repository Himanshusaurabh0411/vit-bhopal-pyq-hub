"use client";

import { useEffect, useState } from "react";
import { loadVibeState, subscribeVibeState, type VibeDemoState } from "@/lib/mvp/demo-state";

export function useVibeState() {
  const [state, setState] = useState<VibeDemoState>(() => loadVibeState());

  useEffect(() => {
    const sync = () => setState(loadVibeState());
    sync();
    return subscribeVibeState(sync);
  }, []);

  return state;
}
