import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { whenIdle } from "../motion/policy.ts";
import { getTier, lowerTier, subscribeTier, type Tier } from "./tier.ts";
import { StageBoundary } from "./ThreeSlot.tsx";

// The same 3D chunk as ThreeSlot's: requested after load and idle, and only at tier ≥ 1.
const Stage = lazy(() => import("./Stage.tsx"));

const root = () => document.documentElement;

/**
 * The home page's Stack (H-01): one canvas fixed behind the page, which draws
 * the Stack into whichever anchor slot is on screen (ThreeSlot anchor="hero"
 * or "how"), so it can travel from the hero to How I build as one object
 * instead of two scenes. The anchors keep their posters for tier 0, for the
 * moments before the first frame, and if the canvas fails.
 *
 * While the canvas is live, <html data-stack-live> hides the anchors' posters.
 */
export function StackStage() {
    const tier = useSyncExternalStore(subscribeTier, getTier, () => 0 as Tier);
    const [load, setLoad] = useState(false);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        if (getTier() === 0) return;
        return whenIdle(() => setLoad(true));
    }, []);

    // Draw only while an anchor is near the viewport. The margin lets the last frames
    // before it stops show the Stack leaving, so no frozen frame is left behind.
    useEffect(() => {
        if (!load) return;
        const anchors = document.querySelectorAll("[data-stack-anchor]");
        const near = new Set<Element>();
        const observer = new IntersectionObserver(
            (entries) => {
                for (const e of entries) e.isIntersecting ? near.add(e.target) : near.delete(e.target);
                setShown(near.size > 0);
            },
            { rootMargin: "100px 0px" },
        );
        anchors.forEach((a) => observer.observe(a));
        return () => observer.disconnect();
    }, [load]);

    useEffect(() => {
        if (tier === 0) delete root().dataset.stackLive;
    }, [tier]);
    useEffect(() => () => void delete root().dataset.stackLive, []);

    const failed = () => {
        delete root().dataset.stackLive;
        lowerTier(0);
    };

    if (!load || tier === 0) return null;
    return (
        <div className="stack-stage" data-shown={shown || undefined} aria-hidden="true">
            <StageBoundary onError={failed}>
                <Suspense fallback={null}>
                    <Stage
                        scene="stack"
                        tier={tier}
                        visible={shown}
                        onReady={() => (root().dataset.stackLive = "")}
                        onLost={failed}
                    />
                </Suspense>
            </StageBoundary>
        </div>
    );
}
