import { Plus } from "lucide-react";

const faqs = [
     { q: "What is Karyashala?", a: "A workspace where a team writes docs together and tracks tasks on a live Kanban board, with each task linked back to the line it came from." },
     { q: "Can several people edit the same doc at once?", a: "Yes. Edits merge, you see each person’s cursor, and comments are threaded on the doc." },
     { q: "Can I turn part of a doc into a task?", a: "Yes. Select an action item and create a linked task. It appears on the board and links back to the doc." },
     { q: "Who can change things in a workspace?", a: "Owners and Editors can. Viewers can read docs and watch the board, but can’t change anything." },
     { q: "Is our work kept separate from other teams?", a: "Yes. Every workspace is isolated, and role checks apply to the app and to live editing alike." },
];

export function Faq() {
     return (
          <section id="faq" className="scroll-mt-24 mx-auto max-w-6xl px-5 sm:px-8">
               <div className="grid gap-10 border-t border-hairline py-20 sm:py-28 lg:grid-cols-[4fr_6fr] lg:gap-16">
                    <h2 className="font-display text-headline font-semibold text-ink">Questions, answered.</h2>
                    <div className="border-b border-hairline">
                         {faqs.map((f) => (
                              <details key={f.q} className="group border-t border-hairline">
                                   <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium text-ink [&::-webkit-details-marker]:hidden">
                                        {f.q}
                                        <Plus className="h-5 w-5 shrink-0 text-ink-2 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" />
                                   </summary>
                                   <p className="max-w-xl pb-5 text-base leading-relaxed text-ink-2">{f.a}</p>
                              </details>
                         ))}
                    </div>
               </div>
          </section>
     );
}