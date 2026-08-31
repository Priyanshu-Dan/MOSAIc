"use client";

import { useTheme } from "@/hooks/use-theme";
import AeroShards from "@/components/AeroShards";

export function HeroBackground() {
  const { theme } = useTheme();
  
  const isDark = theme === "dark";

  return (
    <div className="absolute inset-0">
      <AeroShards
        backgroundColor={isDark ? "#070B14" : "#F8FAFC"}
        shardColor="#7C3AED"
        accentColor={isDark ? "#38BDF8" : "#0EA5E9"}
        placement="full"
        material="chrome"
        detail="balanced"
        effect="ascii"
        flow="stream"
        rippleIntensity={0.6}
        holdToGather
        scale={0.85}
        spread={0.95}
        depth={1}
        speed={1.2}
        spin={1.25}
        interaction="repel"
        density={1.5}
        shardSize={1.1}
        stretch={1}
        turbulence={1}
        glow={1}
        edgeSoftness={2}
        bloom={isDark ? 1.1 : 0.8}
        grain={0.06}
        chromaticAberration={0.0075}
        transitionDuration={1}
        interactionRadius={1.5}
        interactionStrength={0.5}
        paused={false}
      />
    </div>
  );
}
