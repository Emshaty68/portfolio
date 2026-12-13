import { useRef, useState } from "react";
import { X } from "lucide-react";
import type { ProjectImage } from "../content/types.ts";

/**
 * Screenshot grid. Selecting an image opens it at full size in a native
 * <dialog>, which handles focus trapping and the Escape key.
 */
export function Gallery({ images }: { images: ProjectImage[] }) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [active, setActive] = useState<ProjectImage | null>(null);

    const open = (img: ProjectImage) => {
        setActive(img);
        dialogRef.current?.showModal();
    };
    const close = () => dialogRef.current?.close();

    return (
        <>
            <ul className={`grid gap-6 ${images.length > 1 ? "md:grid-cols-2" : ""}`}>
                {images.map((img) => (
                    <li key={img.src}>
                        <figure className="flex flex-col gap-3">
                            <button
                                type="button"
                                className="frame frame-link block w-full cursor-zoom-in text-left"
                                onClick={() => open(img)}
                                aria-label={`Enlarge screenshot: ${img.caption ?? img.alt}`}
                            >
                                <img src={img.src} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" />
                            </button>
                            {img.caption && <figcaption className="t-small text-ink-3">{img.caption}</figcaption>}
                        </figure>
                    </li>
                ))}
            </ul>

            <dialog
                ref={dialogRef}
                onClose={() => setActive(null)}
                onClick={(e) => e.target === e.currentTarget && close()}
                className="m-auto max-h-[92vh] w-[min(96vw,1600px)] max-w-none bg-transparent p-0 backdrop:bg-ink/85"
                aria-label={active?.caption ?? active?.alt ?? "Screenshot"}
            >
                {active && (
                    <div className="relative">
                        <img
                            src={active.src}
                            alt={active.alt}
                            width={active.width}
                            height={active.height}
                            className="max-h-[88vh] w-full rounded-[var(--radius-sm)] object-contain"
                        />
                        <button
                            type="button"
                            onClick={close}
                            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink shadow"
                            aria-label="Close"
                            autoFocus
                        >
                            <X size={20} aria-hidden />
                        </button>
                    </div>
                )}
            </dialog>
        </>
    );
}
