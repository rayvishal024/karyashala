import { Check } from "lucide-react";

const roles = ["Viewer", "Editor", "Owner"] as const;
const rows = [
     { label: "Read docs and boards", access: [true, true, true] },
     { label: "Edit docs and update tasks", access: [false, true, true] },
     { label: "Manage the workspace", access: [false, false, true] },
];

export function Roles() {
     return (
          <section id="roles" className="scroll-mt-24 mx-auto max-w-6xl px-5 sm:px-8">
               <div className="grid gap-10 border-t border-hairline py-20 sm:py-28 lg:grid-cols-[4fr_6fr] lg:gap-16">
                    <div>
                         <h2 className="font-display text-headline font-semibold text-ink">Every workspace is its own space.</h2>
                         <p className="mt-5 max-w-md text-base leading-relaxed text-ink-2">
                              Roles are checked on the server, both for changes made in the app and for live editing. A Viewer can’t edit a doc or move a card.
                         </p>
                    </div>
                    <div className="overflow-x-auto">
                         <table className="w-full min-w-[26rem] text-left text-sm">
                              <thead>
                                   <tr className="border-b border-ink">
                                        <th scope="col" className="py-3 pr-4 font-medium text-muted">Can</th>
                                        {roles.map((r) => (
                                             <th key={r} scope="col" className="px-4 py-3 text-center font-semibold text-ink">{r}</th>
                                        ))}
                                   </tr>
                              </thead>
                              <tbody>
                                   {rows.map((row) => (
                                        <tr key={row.label} className="border-b border-hairline">
                                             <th scope="row" className="py-4 pr-4 font-normal text-ink">{row.label}</th>
                                             {row.access.map((yes, i) => (
                                                  <td key={roles[i]} className="px-4 py-4 text-center">
                                                       {yes ? <Check className="mx-auto h-4 w-4 text-[var(--success-text)]" /> : <span aria-hidden className="text-muted">–</span>}
                                                       <span className="sr-only">{yes ? "Yes" : "No"}</span>
                                                  </td>
                                             ))}
                                        </tr>
                                   ))}
                              </tbody>
                         </table>
                    </div>
               </div>
          </section>
     );
}