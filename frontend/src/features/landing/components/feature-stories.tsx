import { Link2 } from "lucide-react";

function Frame({ children }: { children: React.ReactNode }) {
     return (
          <div className="rounded-2xl border border-hairline bg-subtle p-2">
               <div className="rounded-xl border border-hairline bg-surface p-5 sm:p-6">{children}</div>
          </div>
     );
}

function Caret({ name, color }: { name: string; color: string }) {
     return (
          <span className={`relative ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 ${color}`}>
               <span className={`absolute -top-5 left-0 whitespace-nowrap rounded-sm rounded-bl-none px-1.5 text-xs font-medium text-canvas ${color}`}>
                    {name}
               </span>
          </span>
     );
}

function Story({ title, body, visual, flip = false }: { title: string; body: string; visual: React.ReactNode; flip?: boolean }) {
     return (
          <div className={`grid items-center gap-10 lg:gap-16 ${flip ? "lg:grid-cols-[6fr_4fr]" : "lg:grid-cols-[4fr_6fr]"}`}>
               <div className={flip ? "lg:order-2" : ""}>
                    <h3 className="font-display text-[clamp(1.5rem,1rem+1.6vw,2.25rem)] font-semibold leading-tight text-ink">{title}</h3>
                    <p className="mt-4 max-w-md text-base leading-relaxed text-ink-2">{body}</p>
               </div>
               <div className={flip ? "lg:order-1" : ""}>{visual}</div>
          </div>
     );
}

function DocsVisual() {
     return (
          <Frame>
               <p className="text-xs text-muted">Launch plan</p>
               <p className="mt-6 text-sm leading-relaxed text-ink-2">
                    We ship the editor on Friday.{" "}
                    <span className="rounded-sm bg-presence-1/20 px-0.5 text-ink">
                         Docs first, boards the week after.
                         <Caret name="Maya" color="bg-presence-1" />
                    </span>{" "}
                    Role checks need to be ready before either goes out.
                    <Caret name="Dev" color="bg-presence-2" />
               </p>
               <div className="mt-6 space-y-4 border-l-2 border-hairline pl-4">
                    <div>
                         <p className="text-xs font-medium text-ink">Maya <span className="font-normal text-muted">on “Docs first, boards the week after”</span></p>
                         <p className="mt-1 text-sm text-ink-2">Can we keep boards in the first release?</p>
                    </div>
                    <div>
                         <p className="text-xs font-medium text-ink">Dev</p>
                         <p className="mt-1 text-sm text-ink-2">Yes, if the role checks are ready.</p>
                    </div>
               </div>
          </Frame>
     );
}

const boardColumns = [
     { title: "To do", cards: ["Confirm launch checklist"] },
     { title: "In progress", cards: ["Build editor presence"] },
     { title: "In review", cards: ["Workspace role checks"] },
     { title: "Done", cards: ["Outline release scope"] },
];

function BoardVisual() {
     return (
          <Frame>
               <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {boardColumns.map((col) => (
                         <div key={col.title} className="rounded-lg bg-subtle p-2">
                              <p className="px-1 pb-2 text-xs font-medium text-ink">{col.title}</p>
                              {col.cards.map((card) => (
                                   <p key={card} className="rounded-md border border-hairline bg-surface p-2 text-xs leading-snug text-ink">{card}</p>
                              ))}
                         </div>
                    ))}
               </div>
               <div className="mt-4 rounded-lg border border-hairline bg-canvas p-4">
                    <p className="text-sm font-semibold text-ink">Workspace role checks</p>
                    <dl className="mt-3 grid grid-cols-[6rem_1fr] gap-y-2 text-sm">
                         <dt className="text-muted">Status</dt><dd className="text-ink-2">In review</dd>
                         <dt className="text-muted">Priority</dt><dd className="text-ink-2">High</dd>
                         <dt className="text-muted">Team</dt><dd className="text-ink-2">Engineering</dd>
                    </dl>
               </div>
          </Frame>
     );
}

function LinkVisual() {
     return (
          <Frame>
               <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-ink">Add an invitation flow for new editors</p>
                    <span className="shrink-0 rounded-md bg-subtle px-2 py-1 text-xs text-ink-2">To do</span>
               </div>
               <p className="mt-5 text-xs text-muted">From the doc “Release planning”</p>
               <p className="mt-2 border-l-2 border-accent bg-subtle px-3 py-2.5 text-sm text-ink">
                    Add an invitation flow for new editors
               </p>
               <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent-text">
                    <Link2 className="h-4 w-4" />
                    Open in doc
               </p>
          </Frame>
     );
}

export function FeatureStories() {
     return (
          <section id="product" className="scroll-mt-24 mx-auto max-w-6xl px-5 pb-20 sm:px-8 sm:pb-28">
               <div className="space-y-24 sm:space-y-32">
                    <Story
                         title="Write together without overwriting each other."
                         body="Everyone edits the same document at once. Changes merge instead of colliding, you see each person’s cursor, and comments stay attached to the line they’re about."
                         visual={<DocsVisual />}
                    />
                    <Story
                         flip
                         title="See the work move as it moves."
                         body="Cards travel across To do, In progress, In review and Done, and every open window updates. Open a card for its details without leaving the board."
                         visual={<BoardVisual />}
                    />
                    <Story
                         title="Go from a task back to the line that started it."
                         body="Select a line in a document and create a task from it. The task keeps a link to that line, so anyone can follow it back to the source."
                         visual={<LinkVisual />}
                    />
               </div>
          </section>
     );
}