import { ThreeSlot } from "../three/ThreeSlot.tsx";
import { getTier } from "../three/tier.ts";
import { useDocumentMeta } from "../hooks/useDocumentMeta.ts";

/**
 * QA-only page (built when VITE_QA_ROUTES=1, never in production): hosts the
 * F-05 test scene so the 3D island, tiers, posters and CSP can be tested
 * before the real Stack exists. Add ?tier=0..3 to force a tier.
 */
export default function QaThreePage() {
    useDocumentMeta({ title: "3D island test", path: "/__qa/three" });
    return (
        <div className="container-page py-16">
            <h1 className="t-h2">3D island test</h1>
            <p className="t-meta mt-4 text-ink-2" data-testid="tier">
                Tier {getTier()}
            </p>
            <ThreeSlot
                scene="test"
                className="mt-8 aspect-[16/10] w-full max-w-[56rem]"
                poster={{ dark: "/posters/stack-dark.webp", light: "/posters/stack-light.webp", width: 1440, height: 900 }}
            />
            <div className="h-[150vh]" />
            <p id="below">End of page</p>
        </div>
    );
}
