import { Plus } from "lucide-react";

const faqs = [
     { q: "What is Karyashala?", a: "Live docs and a Kanban board in one workspace, linked together." },
     { q: "Can we edit a doc at the same time?", a: "Yes. You see every cursor, and comments are threaded." },
     { q: "Can I turn a line into a task?", a: "Yes. Select it and create a linked task on the board." },
     { q: "How do I invite my team?", a: "By single-use email invite, or a workspace code you can revoke." },
     { q: "Who can change things?", a: "Owners and Editors. Viewers can only read." },
     { q: "Is our work private to our workspace?", a: "Yes. Every workspace is isolated from the others." },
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