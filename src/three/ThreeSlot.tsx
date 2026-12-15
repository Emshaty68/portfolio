import { Component, lazy, Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useTheme } from "../theme/theme.ts";
import { whenIdle } from "../motion/policy.ts";
import { getTier, lowerTier, subscribeTier, type Tier } from "./tier.ts";
import type { SceneName } from "./scenes.ts";

// The only import of 3D code: a separate chunk, requested after load and idle, and only at tier ≥ 1.
const Stage = lazy(() => import("./Stage.tsx"));

export interface Poster {
    dark: string;
    light: string;
    width: number;
    height: number;
}

interface ThreeSlotProps {
    scene: SceneName;
    /** Rendered from the scene itself; stands in until the first frame, and for good at tier 0. */
    poster: Poster;
    className?: string;
}

/**
 * A place on the page for a 3D scene. It is decorative (aria-hidden): every
 * fact it shows is also in the text. The poster holds the final size, so the
 * scene's arrival never shifts layout.
 */
export function ThreeSlot({ scene, poster, className = "" }: ThreeSlotProps) {
    const theme = useTheme();
    const tier = useSyncExternalStore(subscribeTier, getTier, () => 0 as Tier);
    const [load, setLoad] = useState(false);
    const [live, setLive] = useState(false);

    useEffect(() => {
        if (getTier() === 0) return;
        return whenIdle(() => setLoad(true));
    }, []);

    const failed = () => {
        setLive(false);
        lowerTier(0);
    };

    return (
        <div className={`three-slot ${className}`} data-live={live || undefined} aria-hidden="true">
            <img
                className="three-slot-poster"
                src={poster[theme]}
                width={poster.width}
                height={poster.height}
                alt=""
                decoding="async"
            />
            {load && tier > 0 && (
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
class StageBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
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
