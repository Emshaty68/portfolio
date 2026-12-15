import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from "react";
import { NeutralToneMapping } from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { lowerTier, type Tier } from "./tier.ts";
import type { SceneName } from "./scenes.ts";

export interface SceneProps {
    tier: Tier;
}

// The F-05 test scene is for QA builds only; the condition is replaced at build time, so production
// builds don't contain it. A scene missing from the build throws, and ThreeSlot keeps the poster.
const scenes: Partial<Record<SceneName, ComponentType<SceneProps>>> = {
    stack: lazy(() => import("./scenes/StackScene.tsx")),
    ...(import.meta.env.VITE_QA_ROUTES === "1" ? { test: lazy(() => import("./scenes/TestScene.tsx")) } : {}),
};

/**
 * QA builds only: ?dpr=N forces the pixel ratio, so the poster script can render
 * the still tier-2 scene at 2× (scripts/brand/render-posters.mjs). Production
 * builds drop this branch, like the ?tier override in tier.ts.
 */
function forcedDpr(): number | undefined {
    if (!import.meta.env.VITE_QA_ROUTES) return undefined;
    const dpr = Number(new URLSearchParams(location.search).get("dpr"));
    return dpr > 0 && dpr <= 3 ? dpr : undefined;
}

interface StageProps {
    scene: SceneName;
    tier: Tier;
    /** Called after the first frame has been drawn. */
    onReady: () => void;
    /** The WebGL context was lost or performance collapsed: fall back to the poster. */
    onLost: () => void;
    /**
     * Whether the scene is on screen, when the caller knows better than the
     * canvas does (a fixed canvas always intersects the viewport). Omit to
     * observe the canvas itself.
     */
    visible?: boolean;
}

/**
 * The canvas inside a ThreeSlot. It renders only while on screen, at a pixel
 * ratio and frame loop set by the tier, and steps the tier down if the
 * frame rate keeps falling.
 */
export default function Stage({ scene, tier, onReady, onLost, visible: shown }: StageProps) {
    const Scene = scenes[scene];
    if (!Scene) throw new Error(`The "${scene}" scene is not in this build`);
    const host = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const el = host.current;
        if (!el || shown !== undefined) return;
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
        observer.observe(el);
        return () => observer.disconnect();
    }, [shown]);

    const frameloop = !(shown ?? visible) ? "never" : tier >= 3 ? "always" : "demand";

    return (
        <div ref={host} className="three-slot-stage">
            <Canvas
                dpr={forcedDpr() ?? (tier >= 3 ? [1, 2] : [1, 1.25])}
                frameloop={frameloop}
                camera={{ position: [0, 1.6, 7], fov: 30 }}
                gl={{ antialias: true, powerPreference: "high-performance" }}
                onCreated={({ gl }) => {
                    gl.toneMapping = NeutralToneMapping;
                    gl.domElement.addEventListener("webglcontextlost", (e) => {
                        e.preventDefault();
                        onLost();
                    });
                }}
            >
                <PerformanceMonitor onDecline={() => lowerTier(2)} flipflops={3} onFallback={onLost} />
                <Suspense fallback={null}>
                    <Scene tier={tier} />
                    <FirstFrame onReady={onReady} />
                </Suspense>
                <Redraw when={shown ?? visible} />
            </Canvas>
        </div>
    );
}

/** On demand loops, draw a fresh frame as the scene comes back on screen, not the one it left with. */
function Redraw({ when }: { when: boolean }) {
    const invalidate = useThree((s) => s.invalidate);
    useEffect(() => {
        if (when) invalidate();
    }, [when, invalidate]);
    return null;
}

/** Reports the first drawn frame, once the scene inside the same Suspense has loaded. */
function FirstFrame({ onReady }: { onReady: () => void }) {
    const done = useRef(false);
    useFrame(() => {
        if (done.current) return;
        done.current = true;
        requestAnimationFrame(onReady);
    });
    return null;
}
