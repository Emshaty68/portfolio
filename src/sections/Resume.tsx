import { ArrowUpRight, Download, FileText } from "lucide-react";
import { site } from "../content/site.ts";
import { Action } from "../components/Action.tsx";
import { displayUrl } from "../lib/projects.ts";

const onDark = {
    primary: "!bg-paper !text-ink hover:!bg-accent-soft",
    secondary: "!border-paper/30 !text-paper hover:!border-paper hover:!bg-transparent",
};

/** A sheet of paper standing in for the résumé: name and title only, lines for text. */
function ResumeSheet() {
    const lines = [92, 78, 85, 60, 0, 88, 70, 82, 54, 0, 90, 74, 66];
    return (
        <div
            aria-hidden
            className="mx-auto max-h-[13rem] w-full max-w-[19rem] overflow-hidden rounded-t-[var(--radius-md)] bg-paper px-7 pb-0 pt-8 text-ink ring-1 ring-paper/10 md:mx-0 md:ml-auto md:max-h-none"
        >
            <p className="text-[1.0625rem] font-[650] tracking-[-0.01em] [font-stretch:112%]">{site.name}</p>
            <p className="mt-0.5 t-micro text-ink-3">{site.title}</p>
            <div className="mt-5 h-px bg-rule" />
            <div className="mt-5 flex flex-col gap-2.5 pb-8">
                {lines.map((w, i) =>
                    w === 0 ? (
                        <span key={i} className="mt-2 block h-1.5 w-1/3 rounded-full bg-ink/25" />
                    ) : (
                        <span key={i} className="block h-1 rounded-full bg-ink/10" style={{ width: `${w}%` }} />
                    ),
                )}
            </div>
        </div>
    );
}

export function Resume() {
    const { viewUrl, pdf, updated } = site.resume;
    if (!viewUrl && !pdf) return null;

    return (
        <section id="resume" aria-labelledby="resume-title" className="container-page py-16 md:py-24">
            <div className="grid overflow-hidden rounded-[var(--radius-lg)] bg-ink text-paper md:grid-cols-12 md:gap-8">
                <div className="flex flex-col gap-8 px-6 pt-12 sm:px-10 md:col-span-7 md:px-14 md:py-16">
                    <div className="flex flex-col gap-4">
                        <h2 id="resume-title" className="t-h2">
                            Résumé
                        </h2>
                        <p className="max-w-[30rem] text-paper/75">
                            My experience, skills and projects in one document, for recruiters and hiring teams.
                            {updated && <> Last updated {updated}.</>}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        {pdf && (
                            <Action href={pdf} download className={onDark.primary} aria-label="Download PDF résumé">
                                <Download size={16} aria-hidden />
                                Download PDF
                            </Action>
                        )}
                        {pdf && (
                            <Action href={pdf} external variant="secondary" className={onDark.secondary}>
                                <FileText size={16} aria-hidden />
                                Open PDF
                            </Action>
                        )}
                        {viewUrl && (
                            <Action
                                href={viewUrl}
                                variant={pdf ? "secondary" : "primary"}
                                className={pdf ? onDark.secondary : onDark.primary}
                            >
                                {pdf ? "View online" : "View résumé"}
                                <ArrowUpRight size={16} aria-hidden />
                            </Action>
                        )}
                    </div>

                    {viewUrl && !pdf && <p className="t-small text-paper/55">Opens on {displayUrl(viewUrl).split("/")[0]}</p>}
                </div>

                <div className="mt-12 flex items-end px-6 sm:px-10 md:col-span-5 md:mt-0 md:px-14 md:pt-16">
                    <ResumeSheet />
                </div>
            </div>
        </section>
    );
}
