"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion, useInView, useReducedMotion } from "motion/react";
import { Check, Circle, Link2, Plus, RotateCcw } from "lucide-react";

// 0 idle, 1 line selected, 2 toolbar shown, 3 task created
type Phase = 0 | 1 | 2 | 3;

const TASK = "Add an invitation flow for new editors";
const PREVIEW_LABEL =
     "Product preview: a selected line in the Release planning doc becomes a linked card in the To do column of the board.";

const people = [
     { initial: "M", bg: "bg-presence-1" },
     { initial: "D", bg: "bg-presence-2" },
     { initial: "Y", bg: "bg-presence-3" },
];

const columns = [
     { id: "todo", title: "To do", tasks: [{ title: "Confirm launch checklist", tag: "Product" }] },
     { id: "progress", title: "In progress", tasks: [{ title: "Build editor presence", tag: "Engineering" }] },
     { id: "done", title: "Done", tasks: [{ title: "Outline release scope", tag: "Product" }] },
];

function Caret({ name, color }: { name: string; color: string }) {
     return (
          <span className={`relative ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 ${color}`}>
               <span
                    className={`absolute -top-5 left-0 whitespace-nowrap rounded-sm rounded-bl-none px-1.5 text-xs font-medium text-canvas ${color}`}
               >
                    {name}
               </span>
          </span>
     );
}

function DemoRun({ setDone }: { setDone: (done: boolean) => void }) {
     const reduce = useReducedMotion();
     const ref = useRef<HTMLDivElement>(null);
     const inView = useInView(ref, { once: true, amount: 0.35 });
     const [phase, setPhase] = useState<Phase>(0);
     const move = reduce ? { duration: 0 } : ({ type: "spring", stiffness: 240, damping: 30 } as const);

     useEffect(() => {
          if (reduce) {
               setPhase(3);
               setDone(true);
               return;
          }
          if (!inView) return;
          const timers = [
               setTimeout(() => setPhase(1), 600),
               setTimeout(() => setPhase(2), 1500),
               setTimeout(() => {
                    setPhase(3);
                    setDone(true);
               }, 2500),
          ];
          return () => timers.forEach(clearTimeout);
     }, [inView, reduce, setDone]);

     const selected = phase === 1 || phase === 2;

     return (
          <LayoutGroup>
               <div
                    ref={ref}
                    role="img"
                    aria-label={PREVIEW_LABEL}
                    className="rounded-2xl border border-hairline bg-subtle p-2 shadow-[0_24px_48px_-28px_rgba(28,25,23,0.25)]"
               >
                    <div className="flex items-center justify-between px-3 py-2.5">
                         <span className="text-xs font-medium text-ink-2">Northstar workspace</span>
                         <span className="flex items-center gap-2.5 text-xs text-muted">
                              <span className="flex -space-x-1.5">
                                   {people.map((p) => (
                                        <span
                                             key={p.initial}
                                             className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-subtle text-xs font-medium text-canvas ${p.bg}`}
                                        >
                                             {p.initial}
                                        </span>
                                   ))}
                              </span>
                              <span className="flex items-center gap-1.5">
                                   <span className="h-1.5 w-1.5 rounded-full bg-[var(--success-text)]" />
                                   Live
                              </span>
                         </span>
                    </div>

                    <div className="grid gap-2 lg:grid-cols-[5fr_7fr]">
                         {/* Document */}
                         <section className="rounded-xl border border-hairline bg-surface p-5 sm:p-6">
                              <p className="text-xs text-muted">Documents / Release planning</p>
                              <h3 className="font-display mt-3 text-2xl font-semibold text-ink">Release planning</h3>
                              <p className="mt-4 text-sm leading-relaxed text-ink-2">
                                   The first release should take a team from a decision to work that has an owner.
                              </p>
                              <h4 className="mt-6 text-sm font-semibold text-ink">Next steps</h4>
                              <ul className="mt-4 space-y-5 text-sm text-ink-2">
                                   <li className="flex items-start gap-2.5">
                                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success-text)]" />
                                        <span>Keep workspace setup simple</span>
                                   </li>

                                   <li className="relative flex items-start gap-2.5">
                                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                                        {phase < 3 ? (
                                             <motion.span
                                                  layoutId="task"
                                                  transition={move}
                                                  style={{ borderRadius: 4 }}
                                                  className={`-mx-1 px-1 ${selected ? "bg-accent/25 text-ink" : ""}`}
                                             >
                                                  {TASK}
                                                  {selected && <Caret name="Maya" color="bg-presence-1" />}
                                             </motion.span>
                                        ) : (
                                             <span>
                                                  {TASK}
                                                  <motion.span
                                                       initial={{ opacity: 0 }}
                                                       animate={{ opacity: 1 }}
                                                       transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.4 }}
                                                       className="ml-2 inline-flex items-center gap-1 text-xs font-medium text-accent-text"
                                                  >
                                                       <Link2 className="h-3 w-3" />
                                                       Task
                                                  </motion.span>
                                             </span>
                                        )}
                                        {phase === 2 && (
                                             <motion.span
                                                  initial={{ opacity: 0, y: 4 }}
                                                  animate={{ opacity: 1, y: 0, scale: [1, 1, 0.94] }}
                                                  transition={{
                                                       opacity: { duration: 0.2 },
                                                       y: { duration: 0.2 },
                                                       scale: { duration: 0.9, times: [0, 0.8, 1] },
                                                  }}
                                                  className="absolute left-6 top-full z-20 mt-2 inline-flex items-center gap-1.5 rounded-md bg-cta px-3 py-1.5 text-xs font-medium text-cta-fg shadow-md"
                                             >
                                                  <Plus className="h-3 w-3" />
                                                  Create linked task
                                             </motion.span>
                                        )}
                                   </li>

                                   <li className="flex items-start gap-2.5">
                                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                                        <span>
                                             Make task ownership visible at a glance
                                             <Caret name="Dev" color="bg-presence-2" />
                                        </span>
                                   </li>
                              </ul>
                         </section>

                         {/* Board */}
                         <section className="rounded-xl border border-hairline bg-canvas p-4 sm:p-5">
                              <h3 className="text-sm font-semibold text-ink">Release tasks</h3>
                              <div className="mt-4 grid grid-cols-3 gap-2.5">
                                   {columns.map((col) => {
                                        const isTodo = col.id === "todo";
                                        const count = col.tasks.length + (isTodo && phase === 3 ? 1 : 0);
                                        return (
                                             <div key={col.id} className="min-h-[13rem] rounded-lg bg-subtle p-2">
                                                  <div className="flex items-center justify-between px-1 pb-2 text-xs">
                                                       <span className="font-medium text-ink">{col.title}</span>
                                                       <span className="tabular-nums text-muted">{count}</span>
                                                  </div>
                                                  <div className="space-y-2">
                                                       {isTodo && phase === 3 && (
                                                            <motion.article
                                                                 layoutId="task"
                                                                 transition={move}
                                                                 style={{ borderRadius: 8 }}
                                                                 className="border border-hairline bg-surface p-2.5"
                                                            >
                                                                 <p className="text-[13px] font-medium leading-snug text-ink">{TASK}</p>
                                                                 <motion.p
                                                                      initial={{ opacity: 0 }}
                                                                      animate={{ opacity: 1 }}
                                                                      transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.35 }}
                                                                      className="mt-2 flex items-center gap-1 text-xs font-medium text-accent-text"
                                                                 >
                                                                      <Link2 className="h-3 w-3" />
                                                                      Release planning
                                                                 </motion.p>
                                                            </motion.article>
                                                       )}
                                                       {col.tasks.map((task) => (
                                                            <motion.article
                                                                 key={task.title}
                                                                 layout
                                                                 transition={move}
                                                                 className="rounded-lg border border-hairline bg-surface p-2.5"
                                                            >
                                                                 <p className="text-[13px] font-medium leading-snug text-ink">{task.title}</p>
                                                                 <p className="mt-2 text-xs text-muted">{task.tag}</p>
                                                            </motion.article>
                                                       ))}
                                                  </div>
                                             </div>
                                        );
                                   })}
                              </div>
                         </section>
                    </div>
               </div>
          </LayoutGroup>
     );
}

export function HeroDemo() {
     const [run, setRun] = useState(0);
     const [done, setDone] = useState(false);

     return (
          <div>
               <DemoRun key={run} setDone={setDone} />
               <div className="mt-3 flex items-center justify-between gap-4 text-sm text-muted">
                    <p>Select any line in a doc and it becomes a task that stays linked to it.</p>
                    <button
                         type="button"
                         disabled={!done}
                         onClick={() => {
                              setDone(false);
                              setRun((n) => n + 1);
                         }}
                         className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 font-medium text-ink-2 transition-colors hover:text-ink disabled:invisible"
                    >
                         <RotateCcw className="h-3.5 w-3.5" />
                         Replay
                    </button>
               </div>
          </div>
     );
}