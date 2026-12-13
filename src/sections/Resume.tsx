import { ArrowUpRight, Download, FileText } from "lucide-react";
import { site } from "../content/site.ts";
import { Action } from "../components/Action.tsx";

export function Resume() {
    const { viewUrl, pdf, updated } = site.resume;
    if (!viewUrl && !pdf) return null;

    return (
        <section id="resume" aria-labelledby="resume-title" className="container-page py-16 md:py-24">
            <div className="grid gap-10 rounded-[var(--radius-lg)] bg-ink px-6 py-12 text-paper sm:px-10 md:grid-cols-12 md:gap-8 md:px-14 md:py-16">
                <div className="flex flex-col gap-4 md:col-span-7">
                    <h2 id="resume-title" className="t-h2">
                        Résumé
                    </h2>
                    <p className="max-w-[32rem] text-paper/75">
                        My experience, skills and projects in one document, for recruiters and hiring teams.
                        {updated && <> Last updated {updated}.</>}
                    </p>
                </div>

                <div className="flex flex-col gap-3 md:col-span-5 md:items-end md:justify-end">
                    <div className="flex flex-wrap gap-3 md:justify-end">
                        {pdf && (
                            <Action
                                href={pdf}
                                download
                                className="!bg-paper !text-ink hover:!bg-accent-soft"
                                aria-label="Download résumé as PDF"
                            >
                                <Download size={16} aria-hidden />
                                Download PDF
                            </Action>
                        )}
                        {pdf && (
                            <Action href={pdf} external variant="secondary" className="!border-paper/30 !text-paper hover:!border-paper hover:!bg-transparent">
                                <FileText size={16} aria-hidden />
                                Open PDF
                            </Action>
                        )}
                        {viewUrl && (
                            <Action
                                href={viewUrl}
                                variant={pdf ? "secondary" : "primary"}
                                className={
                                    pdf
                                        ? "!border-paper/30 !text-paper hover:!border-paper hover:!bg-transparent"
                                        : "!bg-paper !text-ink hover:!bg-accent-soft"
                                }
                            >
                                View online résumé
                                <ArrowUpRight size={16} aria-hidden />
                            </Action>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
