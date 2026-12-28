"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, CircleHelp, Loader2, Pencil, Power, Trash2 } from "lucide-react";
import type { FAQ } from "@/types/faq";

interface FAQListProps {
  faqs: FAQ[];
  loading: boolean;
  busyId: string | null;
  onAdd: () => void;
  onEdit: (faq: FAQ) => void;
  onToggleActive: (faq: FAQ) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onDelete: (faq: FAQ) => Promise<boolean>;
}

export default function FAQList({ faqs, loading, busyId, onAdd, onEdit, onToggleActive, onMove, onDelete }: FAQListProps) {
  const [deleteTarget, setDeleteTarget] = useState<FAQ | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (await onDelete(deleteTarget)) setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-[#E4E1D8] bg-white shadow-sm">
        <div className="border-b border-[#E4E1D8] bg-[#F7F5EF]/70 px-5 py-4"><h2 className="font-heading text-xl font-semibold text-[#084C2B]">All FAQs</h2><p className="mt-0.5 text-xs text-[#68736B]">{faqs.length} {faqs.length === 1 ? "question" : "questions"} · active questions appear on the website</p></div>
        {loading ? <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#68736B]"><Loader2 size={19} className="animate-spin text-[#B8955A]" />Loading FAQs...</div> : faqs.length === 0 ? <div className="p-12 text-center"><CircleHelp size={28} className="mx-auto mb-3 text-[#B8955A]" /><p className="font-heading text-lg font-semibold text-[#084C2B]">No FAQs yet</p><p className="mt-1 text-sm text-[#68736B]">Add a question and answer to get started.</p><button type="button" onClick={onAdd} className="mt-4 rounded-full bg-[#084C2B] px-5 py-2 text-sm font-semibold text-white">Add FAQ</button></div> : <ul className="divide-y divide-[#E4E1D8]">{faqs.map((faq, index) => <li key={faq.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:gap-4">
          <div className="flex min-w-0 flex-1 gap-3"><span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F7F5EF] text-xs font-bold text-[#084C2B]">{index + 1}</span><div className="min-w-0"><p className="font-semibold text-[#084C2B]">{faq.question}</p><p className="mt-1 whitespace-pre-line text-sm leading-6 text-[#68736B]">{faq.answer}</p><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${faq.is_active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>{faq.is_active ? "Active" : "Inactive"}</span></div></div>
          <div className="flex items-center gap-1 sm:shrink-0 sm:justify-end">
            <button type="button" title="Move up" aria-label={`Move FAQ ${index + 1} up`} disabled={index === 0 || busyId !== null} onClick={() => onMove(index, -1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] text-[#084C2B] hover:bg-[#F7F5EF] disabled:opacity-35"><ArrowUp size={15} /></button>
            <button type="button" title="Move down" aria-label={`Move FAQ ${index + 1} down`} disabled={index === faqs.length - 1 || busyId !== null} onClick={() => onMove(index, 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] text-[#084C2B] hover:bg-[#F7F5EF] disabled:opacity-35"><ArrowDown size={15} /></button>
            <button type="button" title="Edit FAQ" aria-label={`Edit: ${faq.question}`} disabled={busyId !== null} onClick={() => onEdit(faq)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] text-[#084C2B] hover:bg-[#F7F5EF] disabled:opacity-50"><Pencil size={15} /></button>
            <button type="button" title={faq.is_active ? "Deactivate FAQ" : "Activate FAQ"} aria-label={faq.is_active ? `Deactivate: ${faq.question}` : `Activate: ${faq.question}`} disabled={busyId !== null} onClick={() => onToggleActive(faq)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] text-[#B8955A] hover:bg-[#F7F5EF] disabled:opacity-50">{busyId === faq.id ? <Loader2 size={15} className="animate-spin" /> : <Power size={15} />}</button>
            <button type="button" title="Delete FAQ" aria-label={`Delete: ${faq.question}`} disabled={busyId !== null} onClick={() => setDeleteTarget(faq)} className="flex h-9 w-9 items-center justify-center rounded-full border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"><Trash2 size={15} /></button>
          </div>
        </li>)}</ul>}
      </div>
      {deleteTarget && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) setDeleteTarget(null); }}><div role="dialog" aria-modal="true" aria-labelledby="delete-faq-title" className="w-full max-w-md rounded-2xl border border-[#E4E1D8] bg-white p-6 shadow-2xl"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600"><Trash2 size={22} /></div><h2 id="delete-faq-title" className="font-heading text-xl font-semibold text-[#084C2B]">Delete this FAQ?</h2><p className="mt-2 text-sm leading-6 text-[#68736B]">This will permanently delete “{deleteTarget.question}”.</p><div className="mt-6 flex justify-end gap-2"><button type="button" disabled={deleting} onClick={() => setDeleteTarget(null)} className="rounded-full border border-[#E4E1D8] px-5 py-2.5 text-sm font-semibold">Cancel</button><button type="button" disabled={deleting} onClick={() => void confirmDelete()} className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{deleting && <Loader2 size={15} className="animate-spin" />}Delete FAQ</button></div></div></div>}
    </>
  );
}
