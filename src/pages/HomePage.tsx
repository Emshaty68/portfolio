import { useEffect } from "react";
import { Deck } from "../dots/Deck.tsx";
import { useDocumentMeta } from "../hooks/useDocumentMeta.ts";
import { Hero } from "../sections/Hero.tsx";
import { SelectedWork } from "../sections/SelectedWork.tsx";
import { HowIBuild } from "../sections/HowIBuild.tsx";
import { About } from "../sections/About.tsx";
import { Contact } from "../sections/Contact.tsx";
import { getTheme, THEME_COLOR } from "../theme/theme.ts";

export function HomePage() {
    useDocumentMeta({ path: "/" });

    // This page is always dark (see Layout), so the browser's own bars are too while it is open.
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        meta?.setAttribute("content", THEME_COLOR.dark);
        return () => meta?.setAttribute("content", THEME_COLOR[getTheme()]);
    }, []);

    return (
        <Deck>
            <Hero />
            <SelectedWork />
            <HowIBuild />
            <About />
            <Contact />
        </Deck>
    );
}
