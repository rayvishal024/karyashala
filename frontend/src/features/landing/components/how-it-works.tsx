const steps = [
     { title: "Create a workspace", body: "Set up a separate space for a team or project. Its docs, boards and members stay inside it." },
     { title: "Write it down together", body: "Draft the spec, notes or decisions in a shared doc. Comment on the exact line you mean." },
     { title: "Turn lines into tasks", body: "Select an action item to create a card on the board, then follow it from To do to Done." },
];

export function HowItWorks() {
     return (
          <section id="how-it-works" className="scroll-mt-24 mx-auto max-w-6xl px-5 sm:px-8">
               <div className="border-t border-hairline py-20 sm:py-28">
                    <h2 className="font-display max-w-2xl text-headline font-semibold text-ink">
                         From a note to finished work.
                    </h2>
                    <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
                         {steps.map((step, i) => (
                              <li key={step.title} className="border-t border-ink pt-5">
                                   <span className="font-display text-3xl font-semibold text-ink-2">{i + 1}</span>
                                   <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
                                   <p className="mt-2 max-w-xs text-base leading-relaxed text-ink-2">{step.body}</p>
                              </li>
                         ))}
                    </ol>
               </div>
          </section>
     );
}