import { Component, lazy, Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { whenIdle } from "../motion/policy.ts";
import { getTier, lowerTier, subscribeTier, type Tier } from "./tier.ts";
import type { SceneName } from "./scenes.ts";
import type { StackAnchor } from "./stack.ts";

// The only import of 3D code: a separate chunk, requested after load and idle, and only at tier ≥ 1.
const Stage = lazy(() => import("./Stage.tsx"));

export interface Poster {
    dark: string;
    light: string;
    width: number;
    height: number;
    /** A taller rendering for narrow screens, shown instead of the default below 48rem. */
    tall?: Omit<Poster, "tall">;
}

interface ThreeSlotProps {
    /** The scene to load over the poster, or null for the poster alone (a scene not built yet). */
    scene: SceneName | null;
    /** Rendered from the scene itself; stands in until the first frame, and for good at tier 0. */
    poster: Poster;
    className?: string;
    /**
     * Marks this slot as a place for the home page's Stack, which one fixed
     * canvas (StackStage) draws into whichever anchor is on screen.
     */
    anchor?: StackAnchor;
}

/**
 * A place on the page for a 3D scene. It is decorative (aria-hidden): every
 * fact it shows is also in the text. The poster holds the final size, so the
 * scene's arrival never shifts layout.
 */
export function ThreeSlot({ scene, poster, className = "", anchor }: ThreeSlotProps) {
    const tier = useSyncExternalStore(subscribeTier, getTier, () => 0 as Tier);
    const [load, setLoad] = useState(false);
    const [live, setLive] = useState(false);

    useEffect(() => {
        if (scene === null || getTier() === 0) return;
        return whenIdle(() => setLoad(true));
    }, [scene]);

    const failed = () => {
        setLive(false);
        lowerTier(0);
    };

    return (
        <div className={`three-slot ${className}`} data-live={live || undefined} data-stack-anchor={anchor} aria-hidden="true">
            {/* One poster per theme; CSS shows the one for the current theme, and a lazy image that is
                not displayed is never fetched, so the page loads only the poster it shows, even
                before hydration. */}
            {([undefined, "tall"] as const).flatMap((variant) => {
                const p = variant ? poster.tall : poster;
                if (!p) return [];
                return (["dark", "light"] as const).map((t) => (
                    <img
                        key={`${variant ?? "default"}-${t}`}
                        className="three-slot-poster"
                        data-poster-theme={t}
                        data-poster-variant={variant}
                        src={p[t]}
                        width={p.width}
                        height={p.height}
                        alt=""
                        loading="lazy"
                        decoding="async"
                    />
                ));
            })}
            {scene !== null && load && tier > 0 && (
                <StageBoundary onError={failed}>
                    <Suspense fallback={null}>
                        <Stage scene={scene} tier={tier} onReady={() => setLive(true)} onLost={failed} />
                    </Suspense>
                </StageBoundary>
            )}
        </div>
    );
}

/** Any failure in the 3D chunk (load error, shader error) leaves the poster in place. */
export class StageBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() {
        return { failed: true };
    }
    componentDidCatch() {
        this.props.onError();
    }
    render() {
        return this.state.failed ? null : this.props.children;
    }
}
