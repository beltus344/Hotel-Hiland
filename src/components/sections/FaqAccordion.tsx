"use client";

import { useEffect, useState } from "react";
import { ChevronDown, CircleHelp } from "lucide-react";
import { getFAQs } from "@/services/faq.service";
import type { FAQ } from "@/types/faq";

export default function FaqAccordion() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    void getFAQs(true).then((items) => {
      if (mounted) {
        setFaqs(items);
        setOpenId(items[0]?.id ?? null);
      }
    }).catch(() => {
      if (mounted) setError(true);
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => { mounted = false; };
  }, []);

  if (loading) return <div className="space-y-3" aria-label="Loading FAQs">{[0, 1, 2].map((item) => <div key={item} className="h-16 animate-pulse rounded-2xl border border-border bg-background" />)}</div>;
  if (error) return <p role="status" className="rounded-2xl border border-border bg-background p-5 text-sm text-muted">FAQs are temporarily unavailable. Please contact our reception team for help.</p>;
  if (!faqs.length) return <p className="rounded-2xl border border-border bg-background p-5 text-sm text-muted">There are no FAQs to display right now.</p>;

  return (
    <div className="space-y-3">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div key={faq.id} className={`overflow-hidden rounded-2xl border transition-all duration-300 ${isOpen ? "border-accent/60 bg-background shadow-sm" : "border-border bg-background hover:border-accent/40"}`}>
            <button type="button" onClick={() => setOpenId(isOpen ? null : faq.id)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
              <span className="flex items-center gap-3 font-sans text-sm font-semibold text-primary dark:text-[#80C99A] sm:text-base"><CircleHelp size={17} className="shrink-0 text-accent" />{faq.question}</span>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${isOpen ? "bg-primary text-white" : "bg-primary/10 text-primary dark:text-[#80C99A]"}`}>
                <ChevronDown size={16} className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
              </span>
            </button>
            {isOpen && <div className="border-t border-border px-5 py-3.5"><p className="whitespace-pre-line font-sans text-sm leading-6 text-muted">{faq.answer}</p></div>}
          </div>
        );
      })}
    </div>
  );
}
