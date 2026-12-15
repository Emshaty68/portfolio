import { use, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
    CanvasTexture,
    Color,
    DoubleSide,
    Mesh,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
    Object3D,
    PerspectiveCamera,
    PlaneGeometry,
    PMREMGenerator,
    Scene,
    type DirectionalLight,
    type Group,
    type SpotLight,
} from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { capabilities, layerLabels } from "../../content/capabilities.ts";
import { useTheme } from "../../theme/theme.ts";
import { cloneTokens, readStageTokens, stepTokens, type StageTokens } from "../tokens.ts";
import { labelTexture } from "../label.ts";
import { explodeProgress, getActiveLayer, subscribeStack, type StackAnchor } from "../stack.ts";
import { ACTIVE_SHIFT, CAMERA, POSE, SLAB, ease, fitToRect, projectedExtent, slabY, stackHeight } from "../stackLayout.ts";
import type { SceneProps } from "../Stage.tsx";

/** Slab labels come from the content, so a new layer in capabilities.ts appears here too. */
const LABELS = capabilities.map((c, i) => `${String(i + 1).padStart(2, "0")}  ${layerLabels[c.layer].toUpperCase()}`);
const N = LABELS.length;
const LABEL_HEIGHT = 0.14;

/**
 * Label textures, drawn once per visit and kept: a canvas texture keeps its
 * source canvas, so a new WebGL context uploads it again. The scene suspends
 * on them, so its first reported frame already has its labels.
 */
let labelSet: Promise<{ texture: CanvasTexture; aspect: number }[]> | undefined;
const loadLabels = () => (labelSet ??= Promise.all(LABELS.map((text) => labelTexture(text))));

const damp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Where the key light rests without a mouse, in pointer units (-1..1): high and to the right, in front. */
const KEY_REST = { x: 0.55, y: 0.27 };

function anchorRect(name: StackAnchor): DOMRect | null {
    return document.querySelector(`[data-stack-anchor="${name}"]`)?.getBoundingClientRect() ?? null;
}

/** Pointer in -1..1 across the window, mouse only (the canvas itself ignores pointer events). */
function usePointer(onMove: () => void) {
    const p = useRef({ x: 0.4, y: 0.3, active: false });
    useEffect(() => {
        const move = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            p.current = { x: (e.clientX / innerWidth) * 2 - 1, y: -((e.clientY / innerHeight) * 2 - 1), active: true };
            onMove();
        };
        addEventListener("pointermove", move, { passive: true });
        return () => removeEventListener("pointermove", move);
    }, [onMove]);
    return p;
}

/**
 * A studio environment for reflections, made once from three light panels.
 * Built with three's own PMREMGenerator rather than drei's <Environment>,
 * which would bring HDR and EXR loaders this scene never uses.
 */
function useStudioEnvironment() {
    const gl = useThree((s) => s.gl);
    const scene = useThree((s) => s.scene);
    useLayoutEffect(() => {
        const room = new Scene();
        const panels: [number, number, [number, number, number], [number, number, number], number][] = [
            [8, 4, [0, 6, 0], [Math.PI / 2, 0, 0], 2],
            [6, 1.2, [-6, 1, 2], [0, Math.PI / 2, 0], 1.2],
            [6, 0.6, [6, 0.5, -2], [0, -Math.PI / 2, 0], 0.8],
        ];
        for (const [w, h, position, rotation, intensity] of panels) {
            const panel = new Mesh(
                new PlaneGeometry(w, h),
                new MeshBasicMaterial({ color: new Color(intensity, intensity, intensity), side: DoubleSide }),
            );
            panel.position.set(...position);
            panel.rotation.set(...rotation);
            room.add(panel);
        }
        const pmrem = new PMREMGenerator(gl);
        const target = pmrem.fromScene(room, 0.04);
        scene.environment = target.texture;
        return () => {
            scene.environment = null;
            target.dispose();
            pmrem.dispose();
            room.traverse((o) => {
                if (o instanceof Mesh) {
                    o.geometry.dispose();
                    (o.material as MeshBasicMaterial).dispose();
                }
            });
        };
    }, [gl, scene]);
}

/**
 * A soft round shadow, drawn once as pixels: white, with alpha falling off as
 * (1 - r²)², full under the object and fading to nothing at the rim. Tinted black by its material.
 */
function shadowTexture(): CanvasTexture {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const image = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
            const r = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2);
            const i = (y * size + x) * 4;
            image.data.fill(255, i, i + 3);
            image.data[i + 3] = Math.round(255 * Math.max(0, 1 - r * r) ** 2);
        }
    ctx.putImageData(image, 0, 0);
    return new CanvasTexture(canvas);
}

/**
 * The Stack (task H-01): one slab per layer of a web application, labelled from
 * capabilities.ts, in the theme's material, lit by a key light that follows
 * the pointer. It is drawn into the box of the anchor on screen: assembled in
 * the hero, separating into its layers as How I build scrolls in (H-02), with
 * the layer being read slid forward and its edge lit.
 */
export default function StackScene({ tier }: SceneProps) {
    const theme = useTheme();
    const target = useMemo(() => readStageTokens(theme), [theme]);
    const tokens = useRef<StageTokens | null>(null);
    tokens.current ??= cloneTokens(target);

    const { camera, size, invalidate } = useThree();
    const place = useRef<Group>(null);
    const pose = useRef<Group>(null);
    const slabs = useRef<Group[]>([]);
    const edges = useRef<MeshBasicMaterial[]>([]);
    const labelMaterials = useRef<MeshBasicMaterial[]>([]);
    const shadow = useRef<Mesh>(null);
    const key = useRef<SpotLight>(null);
    const fill = useRef<DirectionalLight>(null);
    const keyTarget = useRef<Object3D>(null);
    const fillTarget = useRef<Object3D>(null);
    const motion = useRef({ explode: 0, active: LABELS.map(() => 0), keyX: KEY_REST.x, keyY: KEY_REST.y });

    const material = useMemo(() => new MeshPhysicalMaterial({ clearcoat: 0.25, clearcoatRoughness: 0.5 }), []);
    const shadowMap = useMemo(shadowTexture, []);
    const labels = use(loadLabels());
    const pointer = usePointer(useMemo(() => () => invalidate(), [invalidate]));
    const still = tier <= 1;

    useStudioEnvironment();

    // Both lights aim at the object's centre, inside the posed group, so they turn with it.
    useLayoutEffect(() => {
        key.current!.target = keyTarget.current!;
        fill.current!.target = fillTarget.current!;
    }, []);

    useLayoutEffect(() => {
        if (!(camera instanceof PerspectiveCamera)) return;
        camera.position.set(0, 0, CAMERA.z);
        camera.fov = CAMERA.fov;
        camera.near = 1;
        camera.far = CAMERA.z * 3;
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
    }, [camera]);

    useEffect(
        () => () => {
            material.dispose();
            shadowMap.dispose();
        },
        [material, shadowMap],
    );

    // On demand loops (tiers 1 and 2), draw when the page moves, the reader's layer changes or the theme changes.
    useEffect(() => {
        const redraw = () => invalidate();
        const opts = { passive: true } as const;
        addEventListener("scroll", redraw, opts);
        addEventListener("resize", redraw, opts);
        const unsubscribe = subscribeStack(redraw);
        return () => {
            removeEventListener("scroll", redraw);
            removeEventListener("resize", redraw);
            unsubscribe();
        };
    }, [invalidate]);
    useEffect(() => invalidate(), [target, invalidate]);

    useFrame((state, delta) => {
        const dt = Math.min(delta, 1 / 20);
        const m = motion.current;
        let settling = false;

        // Theme: about 95% of the way in 600 ms, in step with the circular reveal. Tier 1 snaps.
        const c = tokens.current!;
        settling = stepTokens(c, target, still ? 1 : 1 - Math.exp(-5 * dt)) || settling;
        material.color.copy(c.stackColor);
        material.roughness = c.roughness;
        material.metalness = c.metalness;
        state.scene.environmentIntensity = c.env;
        for (const lm of labelMaterials.current) lm?.color.copy(c.label);
        if (fill.current) {
            fill.current.color.copy(c.fillColor);
            fill.current.intensity = c.fill;
        }

        // Which anchor is on screen: How I build wins once it enters; the hero otherwise; else nothing.
        const vh = size.height;
        const how = anchorRect("how");
        const hero = anchorRect("hero");
        let rect: DOMRect | null = null;
        let goal = 0;
        if (how && how.top < vh && how.bottom > 0) {
            rect = how;
            goal = still ? 1 : explodeProgress(how.top, vh);
        } else if (hero && hero.top < vh && hero.bottom > 0) {
            rect = hero;
        }
        const group = place.current!;
        group.visible = rect !== null;
        if (!rect) return;

        const k = still ? 1 : 1 - Math.exp(-8 * dt);
        m.explode = damp(m.explode, goal, k);
        if (Math.abs(m.explode - goal) > 0.001) settling = true;
        const e = ease(m.explode);

        // Pose: the hero's three-quarter view, turning to show the layers as they separate.
        const drift = tier >= 3 ? Math.sin(state.clock.elapsedTime * 0.12) * 0.05 : 0;
        const rx = damp(POSE.hero.x, POSE.how.x, e);
        const ry = damp(POSE.hero.y, POSE.how.y, e) + drift;
        pose.current!.rotation.set(rx, ry, 0);

        // Fit the object to the anchor's box, exactly where its poster is.
        const extent = projectedExtent(SLAB.w, stackHeight(N, e), SLAB.d, rx, ry);
        const fit = fitToRect(rect, size, extent);
        group.position.set(fit.x, fit.y, 0);
        group.scale.setScalar(fit.scale);

        // Slabs: separate with the explode; the layer being read slides forward.
        const active = rect === how ? getActiveLayer() : -1;
        slabs.current.forEach((slab, i) => {
            const a = (m.active[i] = damp(m.active[i], active === i ? 1 : 0, k));
            if (Math.abs(a - (active === i ? 1 : 0)) > 0.001) settling = true;
            slab.position.set(a * ACTIVE_SHIFT, slabY(i, N, e), 0);
        });
        const anyActive = active >= 0;
        edges.current.forEach((em, i) => {
            if (!em) return;
            const focus = m.active[i];
            // After hours every edge glows and the layer being read glows brighter. In daylight
            // (intensity 0) only the layer being read shows its edge, in the plain accent colour.
            const gain = anyActive ? 0.45 + focus * 1.4 : 1;
            em.color.copy(c.edge).multiplyScalar(Math.max(c.edgeIntensity * gain, focus, 0.0001));
            em.opacity = Math.min(1, c.edgeIntensity + focus);
        });
        if (shadow.current) {
            shadow.current.position.y = slabY(N - 1, N, e) - SLAB.h / 2 - 0.02;
            (shadow.current.material as MeshBasicMaterial).opacity = c.shadow;
        }

        // One key light, following the pointer; on touch it drifts slowly at full tier and rests otherwise.
        const t = state.clock.elapsedTime;
        const px = pointer.current.active ? pointer.current.x : tier >= 3 ? KEY_REST.x + Math.sin(t * 0.25) * 0.35 : KEY_REST.x;
        const py = pointer.current.active ? pointer.current.y : KEY_REST.y;
        const kl = still ? 1 : 1 - Math.exp(-4 * dt);
        m.keyX = damp(m.keyX, px, kl);
        m.keyY = damp(m.keyY, py, kl);
        if (Math.abs(m.keyX - px) + Math.abs(m.keyY - py) > 0.002) settling = true;
        if (key.current) {
            key.current.position.set(m.keyX * 7, 3.2 + m.keyY * 3, 5);
            key.current.color.copy(c.keyColor);
            // 40 cd at ~7.5 units with physical falloff, as designed in the prototype; here without falloff.
            key.current.intensity = c.keyIntensity * 0.7;
        }

        if (settling && tier < 3) invalidate();
    });

    return (
        <>
            <group ref={place} visible={false}>
                {/* The lights turn with the object, so it is lit as designed from every pose. */}
                <group ref={pose}>
                    <object3D ref={keyTarget} />
                    <object3D ref={fillTarget} />
                    <spotLight ref={key} angle={0.5} penumbra={0.9} decay={0} />
                    <directionalLight ref={fill} position={[-6, 2, -3]} />
                    {LABELS.map((text, i) => (
                        <group key={text} ref={(g) => void (g && (slabs.current[i] = g))}>
                            <RoundedBox args={[SLAB.w, SLAB.h, SLAB.d]} radius={0.045} smoothness={4} material={material} />
                            {/* The edge line on the front top edge: light catching the chamfer after hours. */}
                            <mesh position={[0, SLAB.h / 2 - 0.022, SLAB.d / 2 + 0.0015]}>
                                <boxGeometry args={[SLAB.w - 0.16, 0.007, 0.002]} />
                                <meshBasicMaterial
                                    ref={(em) => void (em && (edges.current[i] = em))}
                                    toneMapped={false}
                                    transparent
                                />
                            </mesh>
                            <mesh
                                position={[-SLAB.w / 2 + 0.16 + (LABEL_HEIGHT * labels[i].aspect) / 2, -0.012, SLAB.d / 2 + 0.002]}
                                scale={[LABEL_HEIGHT * labels[i].aspect, LABEL_HEIGHT, 1]}
                            >
                                <planeGeometry />
                                <meshBasicMaterial
                                    ref={(lm) => void (lm && (labelMaterials.current[i] = lm))}
                                    map={labels[i].texture}
                                    transparent
                                    toneMapped={false}
                                />
                            </mesh>
                        </group>
                    ))}
                    <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} scale={[SLAB.w * 1.5, SLAB.d * 1.7, 1]}>
                        <planeGeometry />
                        <meshBasicMaterial map={shadowMap} color="black" transparent depthWrite={false} />
                    </mesh>
                </group>
            </group>
        </>
    );
}
