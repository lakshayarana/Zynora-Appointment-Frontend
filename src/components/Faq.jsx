import { Plus } from 'lucide-react';

const faqs = [
  ['Do my customers need an account?', 'No. Invitees book with just their name, email and phone.'],
  ['Which timezone do I see?', 'Hosts see their own timezone; invitees see theirs. Everything is stored in UTC.'],
  ['Can I connect Google Calendar?', 'Yes. Connect it under Integrations to hide busy times and create events automatically.'],
  ['Can I cancel or reschedule a booking?', 'Yes. Hosts can do it from the dashboard, and invitees get a secure link in their confirmation email.'],
];
export default function Faq() {
  return (
    <section id="faq" className="mx-auto grid max-w-7xl gap-10 px-5 py-28 lg:grid-cols-[1fr_1.3fr]">
      <h2 className="haze h-fit w-fit text-4xl leading-[1.02] md:text-6xl">Questions, answered.</h2>
      <div className="card divide-y divide-hairline px-6">{faqs.map(([q, a]) => (
        <details key={q} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">{q}<Plus size={18} className="shrink-0 text-brand transition group-open:rotate-45" /></summary><p className="mt-3 max-w-prose leading-7 text-muted">{a}</p></details>))}</div>
    </section>
  );
}
