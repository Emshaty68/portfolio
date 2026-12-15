import { useDocumentMeta } from "../hooks/useDocumentMeta.ts";
import { Hero } from "../sections/Hero.tsx";
import { SelectedWork } from "../sections/SelectedWork.tsx";
import { HowIBuild } from "../sections/HowIBuild.tsx";
import { About } from "../sections/About.tsx";
import { Contact } from "../sections/Contact.tsx";
import { StackStage } from "../three/StackStage.tsx";

export function HomePage() {
    useDocumentMeta({ path: "/" });
    return (
        <>
            <StackStage />
            <Hero />
            <SelectedWork />
            <HowIBuild />
            <About />
            <Contact />
        </>
    );
}
