import { useEffect, useRef, useState } from "react";
import { whenIdle } from "../motion/policy.ts";
import { getTier, lowerTier } from "../three/tier.ts";

/**
 * The landscape behind every place on the home page. It is decorative. The
 * code loads after the page is idle and only where WebGL is worth using
 * (tier ≥ 1); until its first frame, and for good at tier 0, a still of it
 * shows instead (scripts/brand/render-dots.mjs).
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
                stop = await createDots(canvas, { onLost: fail });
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

    return (
        <>
            <picture>
                <source media="(max-aspect-ratio: 1/1)" srcSet="/images/dots/scene-narrow.png" width={195} height={422} />
                <img className="dot-poster" src="/images/dots/scene-wide.png" width={480} height={300} alt="" fetchPriority="high" decoding="async" />
            </picture>
            {load && <canvas ref={canvasRef} className="dot-stage" aria-hidden="true" />}
        </>
    );
}
