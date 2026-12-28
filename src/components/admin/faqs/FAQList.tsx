"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, CircleHelp, Loader2, Pencil, Power, Trash2 } from "lucide-react";
import type { FAQ } from "@/types/faq";

interface FAQListProps {
  faqs: FAQ[];
  totalCount: number;
  startIndex: number;
  loading: boolean;
  busyId: string | null;
  onAdd: () => void;
  onEdit: (faq: FAQ) => void;
  onToggleActive: (faq: FAQ) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onDelete: (faq: FAQ) => Promise<boolean>;
}

export default function FAQList({ faqs, totalCount, startIndex, loading, busyId, onAdd, onEdit, onToggleActive, onMove, onDelete }: FAQListProps) {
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
      <div className="overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-sm">
        <div className="border-b border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF]/70 dark:bg-[#111A15]/70 px-5 py-4"><h2 className="font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">All FAQs</h2><p className="mt-0.5 text-xs text-[#68736B] dark:text-[#A6B2A8]">{totalCount} {totalCount === 1 ? "question" : "questions"} · active questions appear on the website</p></div>
        {loading ? <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#68736B] dark:text-[#A6B2A8]"><Loader2 size={19} className="animate-spin text-[#B8955A]" />Loading FAQs...</div> : totalCount === 0 ? <div className="p-12 text-center"><CircleHelp size={28} className="mx-auto mb-3 text-[#B8955A]" /><p className="font-heading text-lg font-semibold text-[#084C2B] dark:text-[#E7EFE9]">No FAQs yet</p><p className="mt-1 text-sm text-[#68736B] dark:text-[#A6B2A8]">Add a question and answer to get started.</p><button type="button" onClick={onAdd} className="mt-4 rounded-full bg-[#084C2B] px-5 py-2 text-sm font-semibold text-white">Add FAQ</button></div> : <ul className="divide-y divide-[#E4E1D8]">{faqs.map((faq, index) => { const absoluteIndex = startIndex + index; return <li key={faq.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:gap-4">
          <div className="flex min-w-0 flex-1 gap-3"><span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F7F5EF] dark:bg-[#111A15] text-xs font-bold text-[#084C2B] dark:text-[#E7EFE9]">{absoluteIndex + 1}</span><div className="min-w-0"><p className="font-semibold text-[#084C2B] dark:text-[#E7EFE9]">{faq.question}</p><p className="mt-1 whitespace-pre-line text-sm leading-6 text-[#68736B] dark:text-[#A6B2A8]">{faq.answer}</p><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${faq.is_active ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300" : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"}`}>{faq.is_active ? "Active" : "Inactive"}</span></div></div>
          <div className="flex items-center gap-1 sm:shrink-0 sm:justify-end">
            <button type="button" title="Move up" aria-label={`Move FAQ ${absoluteIndex + 1} up`} disabled={absoluteIndex === 0 || busyId !== null} onClick={() => onMove(absoluteIndex, -1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] dark:border-[#34453A] text-[#084C2B] dark:text-[#E7EFE9] hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:opacity-35"><ArrowUp size={15} /></button>
            <button type="button" title="Move down" aria-label={`Move FAQ ${absoluteIndex + 1} down`} disabled={absoluteIndex === totalCount - 1 || busyId !== null} onClick={() => onMove(absoluteIndex, 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] dark:border-[#34453A] text-[#084C2B] dark:text-[#E7EFE9] hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:opacity-35"><ArrowDown size={15} /></button>
            <button type="button" title="Edit FAQ" aria-label={`Edit: ${faq.question}`} disabled={busyId !== null} onClick={() => onEdit(faq)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] dark:border-[#34453A] text-[#084C2B] dark:text-[#E7EFE9] hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:opacity-50"><Pencil size={15} /></button>
            <button type="button" title={faq.is_active ? "Deactivate FAQ" : "Activate FAQ"} aria-label={faq.is_active ? `Deactivate: ${faq.question}` : `Activate: ${faq.question}`} disabled={busyId !== null} onClick={() => onToggleActive(faq)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] dark:border-[#34453A] text-[#B8955A] hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:opacity-50">{busyId === faq.id ? <Loader2 size={15} className="animate-spin" /> : <Power size={15} />}</button>
            <button type="button" title="Delete FAQ" aria-label={`Delete: ${faq.question}`} disabled={busyId !== null} onClick={() => setDeleteTarget(faq)} className="flex h-9 w-9 items-center justify-center rounded-full border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 disabled:opacity-50"><Trash2 size={15} /></button>
          </div>
        </li>; })}</ul>}
      </div>
      {deleteTarget && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) setDeleteTarget(null); }}><div role="dialog" aria-modal="true" aria-labelledby="delete-faq-title" className="w-full max-w-md rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-6 shadow-2xl"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400"><Trash2 size={22} /></div><h2 id="delete-faq-title" className="font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">Delete this FAQ?</h2><p className="mt-2 text-sm leading-6 text-[#68736B] dark:text-[#A6B2A8]">This will permanently delete “{deleteTarget.question}”.</p><div className="mt-6 flex justify-end gap-2"><button type="button" disabled={deleting} onClick={() => setDeleteTarget(null)} className="rounded-full border border-[#E4E1D8] dark:border-[#34453A] px-5 py-2.5 text-sm font-semibold">Cancel</button><button type="button" disabled={deleting} onClick={() => void confirmDelete()} className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{deleting && <Loader2 size={15} className="animate-spin" />}Delete FAQ</button></div></div></div>}
    </>
  );
}
