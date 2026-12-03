const parts = [
     { name: "Yjs", detail: "Edits merge, never overwrite." },
     { name: "PostgreSQL", detail: "Durable storage." },
     { name: "Redis Pub/Sub", detail: "Live updates to every window." },
     { name: "WebSockets", detail: "Private rooms per workspace." },
];

export function UnderTheHood() {
     return (
          <section className="mx-auto max-w-6xl px-5 sm:px-8">
               <div className="border-t border-hairline py-16 sm:py-20">
                    <h2 className="text-lg font-semibold text-ink">Under the hood</h2>
                    <dl className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                         {parts.map((p) => (
                              <div key={p.name}>
                                   <dt className="text-base font-semibold text-ink">{p.name}</dt>
                                   <dd className="mt-1.5 text-sm leading-relaxed text-ink-2">{p.detail}</dd>
                              </div>
                         ))}
                    </dl>
               </div>
          </section>
     );
}