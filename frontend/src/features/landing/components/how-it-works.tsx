const steps = [
     { title: "Create a workspace", body: "A private space for your team." },
     { title: "Invite your team", body: "By email, or with a shareable code." },
     { title: "Write together", body: "Live docs with comments." },
     { title: "Track the work", body: "Turn any line into a card." },
];

export function HowItWorks() {
     return (
          <section id="how-it-works" className="scroll-mt-24 mx-auto max-w-6xl px-5 sm:px-8">
               <div className="border-t border-hairline py-16 sm:py-24">
                    <h2 className="font-display text-headline font-semibold text-ink">Up and running in four steps.</h2>
                    <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                         {steps.map((step, i) => (
                              <li key={step.title} className="border-t border-ink pt-4">
                                   <span className="font-display text-3xl font-semibold text-ink-2">{i + 1}</span>
                                   <h3 className="mt-3 text-lg font-semibold text-ink">{step.title}</h3>
                                   <p className="mt-1.5 text-base text-ink-2">{step.body}</p>
                              </li>
                         ))}
                    </ol>
               </div>
          </section>
     );
}