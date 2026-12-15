import { useDocumentMeta } from "../hooks/useDocumentMeta.ts";
import { Hero } from "../sections/Hero.tsx";
import { SelectedWork } from "../sections/SelectedWork.tsx";
import { HowIBuild } from "../sections/HowIBuild.tsx";
import { About } from "../sections/About.tsx";
import { Contact } from "../sections/Contact.tsx";

export function HomePage() {
    useDocumentMeta({ path: "/" });
    return (
        <>
            <Hero />
            <SelectedWork />
            <HowIBuild />
            <About />
            <Contact />
        </>
    );
}
