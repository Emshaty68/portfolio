import { useEffect, useRef, useState } from "react";
import { whenIdle } from "../motion/policy.ts";
import { getTier, lowerTier } from "../three/tier.ts";
import { screenIds } from "./views.ts";

/**
 * The live portrait behind every screen. It is decorative. The code loads after
 * the page is idle and only where WebGL is worth using (tier ≥ 1); until its
 * first frame, and for good at tier 0, each screen shows its DotPoster instead.
 */
export function DotStage() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [load, setLoad] = useState(false);

    useEffect(() => {
        if (getTier() === 0) return;
        return whenIdle(() => setLoad(true));
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!load || !canvas) return;
        let cancelled = false;
        let stop: (() => void) | undefined;
        const root = document.documentElement;
        const fail = () => {
            if (cancelled) return;
            delete root.dataset.dotsLive;
            lowerTier(0);
            setLoad(false);
        };
        import("./engine.ts")
            .then(async ({ createDots }) => {
                if (cancelled) return;
                stop = await createDots(canvas, { motion: getTier() > 1, onLost: fail });
                if (cancelled) return stop();
                root.dataset.dotsLive = "";
            })
            .catch(fail);
        return () => {
            cancelled = true;
            delete root.dataset.dotsLive;
            stop?.();
        };
    }, [load]);

    return load ? <canvas ref={canvasRef} className="dot-stage" aria-hidden="true" /> : null;
}

/** A screen's picture as a still image, as the live dots draw it (scripts/brand/render-dots.mjs). */
export function DotPoster({ screen }: { screen: number }) {
    const file = `/images/dots/${screenIds[screen]}`;
    return (
        <picture>
            <source media="(max-width: 47.99rem), (max-aspect-ratio: 1/1)" srcSet={`${file}-narrow.png`} width={585} height={1266} />
            <img
                className="dot-poster"
                src={`${file}-wide.png`}
                width={1440}
                height={900}
                alt=""
                loading={screen === 0 ? "eager" : "lazy"}
                fetchPriority={screen === 0 ? "high" : undefined}
                decoding="async"
            />
        </picture>
    );
}
