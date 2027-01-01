import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { Link, useLocation, useNavigationType } from "react-router";
import { site } from "../content/site.ts";
import { motionAllowed } from "../motion/policy.ts";
import { camera, holdAt, lookAt, onFrame, resetCamera, travelling, travelTo } from "./camera.ts";
import { DotStage } from "./DotStage.tsx";
import { screenIds } from "./views.ts";

/** The screen each history entry was left on, so Back from a project returns to it. */
const left = new Map<string, number>();

const LAST = screenIds.length - 1;

/** The nearest box around `el`, inside the deck, that can still scroll by `dy`. */
function scrollsOn(el: Element | null, deck: Element, dy: number): boolean {
    for (let e = el; e && e !== deck; e = e.parentElement) {
        if (!/auto|scroll/.test(getComputedStyle(e).overflowY)) continue;
        if (dy < 0 ? e.scrollTop > 0 : e.scrollTop + e.clientHeight < e.scrollHeight - 1) return true;
    }
    return false;
}

/** A piece of a screen's text, standing at its own distance from the camera. */
interface Piece {
    el: HTMLElement;
    screen: number;
    /** data-depth: how strongly it answers to the camera. 1 is the boxes' distance; more is nearer. */
    depth: number;
    sway: number;
    shown: boolean;
}

/**
 * The home page: five screens in one space, around the dot portrait.
 *
 * Without JavaScript it is a plain sideways scroller, one full screen after
 * another. With it, the screens are stacked in front of the camera
 * (camera.ts), and every piece of text comes out of the distance, stops, and
 * goes past as the camera moves. The wheel, the arrow keys and a swipe each go
 * to the next place; links to a section and keyboard focus go straight there.
 */
export function Deck({ children }: { children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const heading = useRef(0);
    const keyRef = useRef("");
    const { key, hash } = useLocation();
    const navigationType = useNavigationType();
    keyRef.current = key;

    const go = (screen: number) => {
        heading.current = Math.min(LAST, Math.max(0, screen));
        left.set(keyRef.current, heading.current);
        travelTo(heading.current);
    };

    // Before the first paint: lay the screens out in depth, at the place the address or Back asks for.
    useLayoutEffect(() => {
        const deck = ref.current!;
        const motion = motionAllowed();
        const pieces: Piece[] = [...deck.querySelectorAll<HTMLElement>("[data-depth]")].map((el, i) => ({
            el,
            screen: [...deck.children].indexOf(el.closest(".screen")!),
            depth: Number(el.dataset.depth),
            sway: i * 1.7,
            shown: true,
        }));
        /** Eases to 1 while someone uses the text, which then holds still. */
        let held = 0;

        /** Everything grows out of the middle of the window, so each piece needs to know where that is from it. */
        const measure = () => {
            for (const { el } of pieces) el.style.transform = "none";
            const { width, height } = deck.getBoundingClientRect();
            for (const { el } of pieces) {
                const box = el.getBoundingClientRect();
                el.style.transformOrigin = `${width / 2 - box.left}px ${height / 2 - box.top}px`;
            }
            place();
        };

        const place = () => {
            const { at, lookX, lookY, time } = camera;
            const busy = deck.querySelector(".scroller:hover, .scroller:focus-within") !== null;
            held += (Number(busy) - held) * (motion ? 0.08 : 1);
            for (const piece of pieces) {
                const { el, screen, depth, sway } = piece;
                const ahead = screen - at;
                const shown = Math.abs(ahead) < 0.5;
                if (shown) {
                    const t = Math.min(1, Math.max(0, (Math.abs(ahead) - 0.06) / 0.4));
                    el.style.opacity = String(1 - t * t * (3 - 2 * t));
                    const loose = 1 - held;
                    const x = -lookX * 9 * depth * loose;
                    const y = (-lookY * 6 * depth + Math.sin(time * 0.8 + sway) * 4 * Math.min(1, time)) * loose;
                    const scale = 1 / Math.max(0.2, 1 + ahead * 0.8 * depth);
                    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
                } else if (piece.shown) {
                    el.style.opacity = "0";
                }
                if (shown !== piece.shown) {
                    piece.shown = shown;
                    el.toggleAttribute("data-away", !shown);
                }
            }
            const arrived = travelling() ? "" : screenIds[Math.round(at)];
            if (deck.dataset.at !== arrived) deck.dataset.at = arrived;
        };

        deck.parentElement!.closest<HTMLElement>(".home")!.dataset.space = "";
        resetCamera(heading.current, motion);
        measure();
        const stop = onFrame(place);
        const observer = new ResizeObserver(measure);
        observer.observe(deck);
        document.fonts?.ready.then(() => ref.current && measure());
        return () => {
            stop();
            observer.disconnect();
        };
    }, []);

    // Runs after ScrollManager, which has already moved focus to the section the address names.
    const first = useRef(true);
    useLayoutEffect(() => {
        const saved = navigationType === "POP" ? left.get(key) : undefined;
        const named = screenIds.indexOf(hash.slice(1) as (typeof screenIds)[number]);
        const screen = saved ?? Math.max(0, named);
        if (first.current) {
            first.current = false;
            heading.current = screen;
            left.set(key, screen);
            resetCamera(screen, motionAllowed());
        } else go(screen);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    useEffect(() => {
        const deck = ref.current!;
        deck.dataset.ready = "";

        // One place per wheel gesture: a trackpad keeps sending events after the fingers lift.
        let lastWheel = -Infinity;
        let lastPanel = -Infinity;
        let moved = -Infinity;
        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey) return;
            const now = performance.now();
            const by = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            if (by === e.deltaY && scrollsOn(e.target as Element, deck, by)) {
                lastPanel = lastWheel = now;
                return;
            }
            e.preventDefault();
            const sameGesture = now - lastWheel < 120;
            lastWheel = now;
            if (Math.abs(by) < 4 || now - lastPanel < 350) return;
            // A new turn of the wheel may start once the flight is nearly over.
            if (Math.abs(camera.at - heading.current) > 0.12 || (sameGesture && now - moved < 2200)) return;
            moved = now;
            go(heading.current + Math.sign(by));
        };

        const onKey = (e: KeyboardEvent) => {
            if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
            const target = e.target as Element;
            if (target.closest?.("input, textarea, select")) return;
            const sideways = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            const along = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
            const by = sideways ?? along;
            if (!by || (along && scrollsOn(target, deck, along))) return;
            e.preventDefault();
            go(heading.current + by);
        };

        // A finger drags the camera itself; letting go carries on to the nearest place that way.
        let touch: { x: number; y: number; at: number; time: number; by: "?" | "us" | "box"; moved: number } | null = null;
        const onTouchStart = (e: TouchEvent) => {
            const t = e.touches[0];
            touch = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: camera.at, time: e.timeStamp, by: "?", moved: 0 } : null;
        };
        const onTouchMove = (e: TouchEvent) => {
            if (!touch || touch.by === "box") return;
            const dx = touch.x - e.touches[0].clientX;
            const dy = touch.y - e.touches[0].clientY;
            const upright = Math.abs(dy) > Math.abs(dx);
            if (touch.by === "?") {
                if (Math.hypot(dx, dy) < 8) return;
                const typing = (e.target as Element).closest("input, textarea");
                touch.by = typing || (upright && scrollsOn(e.target as Element, deck, dy)) ? "box" : "us";
                if (touch.by === "box") return;
            }
            if (e.cancelable) e.preventDefault();
            touch.moved = upright ? dy / (innerHeight * 0.75) : dx / (innerWidth * 0.9);
            if (motionAllowed()) holdAt(Math.min(LAST, Math.max(0, touch.at + Math.min(1, Math.max(-1, touch.moved)))));
        };
        const onTouchEnd = (e: TouchEvent) => {
            if (touch?.by === "us") {
                const quick = Math.abs(touch.moved) / Math.max(1, e.timeStamp - touch.time) > 0.0004;
                const far = Math.abs(touch.moved) > (quick ? 0.04 : 0.25);
                go(Math.round(touch.at) + (far && e.type === "touchend" ? Math.sign(touch.moved) : 0));
            }
            touch = null;
        };

        const onPointer = (e: PointerEvent) => {
            if (e.pointerType === "mouse") lookAt((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
        };
        const onFocus = (e: FocusEvent) => {
            const screen = [...deck.children].indexOf((e.target as Element).closest(".screen")!);
            if (screen >= 0 && screen !== heading.current) go(screen);
        };

        deck.addEventListener("wheel", onWheel, { passive: false });
        deck.addEventListener("touchstart", onTouchStart, { passive: true });
        deck.addEventListener("touchmove", onTouchMove, { passive: false });
        deck.addEventListener("touchend", onTouchEnd);
        deck.addEventListener("touchcancel", onTouchEnd);
        deck.addEventListener("focusin", onFocus);
        addEventListener("keydown", onKey);
        addEventListener("pointermove", onPointer, { passive: true });
        return () => {
            deck.removeEventListener("wheel", onWheel);
            deck.removeEventListener("touchstart", onTouchStart);
            deck.removeEventListener("touchmove", onTouchMove);
            deck.removeEventListener("touchend", onTouchEnd);
            deck.removeEventListener("touchcancel", onTouchEnd);
            deck.removeEventListener("focusin", onFocus);
            removeEventListener("keydown", onKey);
            removeEventListener("pointermove", onPointer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <>
            {/* No menu on screen. The same links wait here for keyboards and screen readers, and show when focused. */}
            <nav aria-label="Main" className="space-nav">
                {[{ label: "Home", href: "/#home" }, ...site.nav].map((item) => (
                    <Link key={item.href} to={item.href}>
                        {item.label}
                    </Link>
                ))}
            </nav>
            <DotStage />
            <div ref={ref} className="deck">
                {children}
            </div>
        </>
    );
}
