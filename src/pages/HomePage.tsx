import { useDocumentMeta } from "../hooks/useDocumentMeta.ts";
import { Hero } from "../sections/Hero.tsx";
import { SelectedWork } from "../sections/SelectedWork.tsx";
import { Capabilities } from "../sections/Capabilities.tsx";
import { About } from "../sections/About.tsx";
import { Resume } from "../sections/Resume.tsx";
import { Contact } from "../sections/Contact.tsx";

export function HomePage() {
    useDocumentMeta({ path: "/" });
    return (
        <>
            <Hero />
            <SelectedWork />
            <Capabilities />
            <About />
            <Resume />
            <Contact />
        </>
    );
}
