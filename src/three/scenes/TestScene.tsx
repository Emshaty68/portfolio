import { useEffect, useMemo, useRef, useState } from "react";
import type { AmbientLight, CanvasTexture, DirectionalLight, Group, MeshBasicMaterial, MeshStandardMaterial } from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useTheme } from "../../theme/theme.ts";
import { cloneTokens, readStageTokens, stepTokens, type StageTokens } from "../tokens.ts";
import { labelTexture } from "../label.ts";
import type { SceneProps } from "../Stage.tsx";

/**
 * Test scene for the 3D island (task F-05): three slabs in the Stack's
 * material, lit from the theme tokens, with one text label. It exercises
 * everything the real scene relies on (theme tokens, interpolation, demand
 * rendering, a text label) without being the Stack itself (Phase 4).
 */
export default function TestScene({ tier }: SceneProps) {
    const theme = useTheme();
    const target = useMemo(() => readStageTokens(theme), [theme]);
    const current = useRef<StageTokens | null>(null);
    current.current ??= cloneTokens(target);

    const group = useRef<Group>(null);
    const materials = useRef<MeshStandardMaterial[]>([]);
    const key = useRef<DirectionalLight>(null);
    const fill = useRef<AmbientLight>(null);
    const label = useRef<MeshBasicMaterial>(null);
    const invalidate = useThree((s) => s.invalidate);
    const [text, setText] = useState<{ texture: CanvasTexture; aspect: number } | null>(null);

    useEffect(() => {
        let texture: CanvasTexture | undefined;
        let live = true;
        labelTexture("Test scene").then((t) => {
            texture = t.texture;
            if (live) setText(t);
            else t.texture.dispose();
        });
        return () => {
            live = false;
            texture?.dispose();
        };
    }, []);
    useEffect(() => invalidate(), [text, invalidate]);

    useFrame((_, delta) => {
        const c = current.current!;
        // About 95% of the way in 600 ms, in step with the circular reveal. Tier 1 snaps.
        const k = tier <= 1 ? 1 : 1 - Math.exp(-5 * Math.min(delta, 1 / 20));
        const moving = stepTokens(c, target, k);
        for (const m of materials.current) {
            m.color.copy(c.stackColor);
            m.roughness = c.roughness;
            m.metalness = c.metalness;
            m.emissive.copy(c.edge);
            m.emissiveIntensity = c.edgeIntensity * 0.004;
        }
        if (key.current) {
            key.current.color.copy(c.keyColor);
            key.current.intensity = c.keyIntensity * 0.6;
        }
        if (fill.current) fill.current.intensity = c.fill + c.env * 0.6;
        label.current?.color.copy(c.label);
        if (group.current && tier >= 3) group.current.rotation.y += delta * 0.15;
        // On demand loops (tiers 1 and 2), keep drawing only while the theme is still changing.
        if (moving && tier < 3) invalidate();
    });

    return (
        <>
            <ambientLight ref={fill} />
            <directionalLight ref={key} position={[3, 5, 4]} />
            <group ref={group} rotation={[0.35, 0.5, 0]}>
                {[0, 1, 2].map((i) => (
                    <RoundedBox key={i} args={[2.6, 0.24, 1.7]} radius={0.05} position={[0, (i - 1) * 0.34, 0]}>
                        <meshStandardMaterial ref={(m) => void (m && (materials.current[i] = m))} />
                    </RoundedBox>
                ))}
            </group>
            {text && (
                <mesh position={[0, -1.5, 0]} scale={[0.16 * 1.4 * text.aspect, 0.16 * 1.4, 1]}>
                    <planeGeometry />
                    <meshBasicMaterial ref={label} map={text.texture} transparent toneMapped={false} />
                </mesh>
            )}
        </>
    );
}
