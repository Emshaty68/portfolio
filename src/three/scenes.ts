/**
 * Names of the scenes a ThreeSlot can show. The scene code itself is
 * registered in Stage.tsx, inside the lazy 3D chunk; this file holds only the
 * names so the main bundle can refer to them.
 */
export type SceneName = "test" | "stack";
