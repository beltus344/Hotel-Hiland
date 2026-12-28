"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertCircle, ArrowDown, ArrowUp, CheckCircle2, CircleHelp, Loader2, Pencil, Plus, Power, RefreshCw, Save, Trash2, X } from "lucide-react";
import { createFAQ, deleteFAQ, getFAQs, updateFAQ } from "@/services/faq.service";
import type { FAQ, FAQInput } from "@/types/faq";

const blankForm = { question: "", answer: "", is_active: true };

export default function FAQsPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(blankForm);
  const [deleteTarget, setDeleteTarget] = useState<FAQ | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setFaqs(await getFAQs()); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to load FAQs."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function beginAdd() {
    setEditingId(null); setForm(blankForm); setFormOpen(true); setError(""); setSuccess("");
  }

  function beginEdit(faq: FAQ) {
    setEditingId(faq.id); setForm({ question: faq.question, answer: faq.answer, is_active: faq.is_active }); setFormOpen(true); setError(""); setSuccess("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = editingId ? faqs.find((faq) => faq.id === editingId) : null;
    const input: FAQInput = { ...form, question: form.question.trim(), answer: form.answer.trim(), display_order: current?.display_order ?? (faqs.length ? Math.max(...faqs.map((faq) => faq.display_order)) + 1 : 1) };
    setSaving(true); setError(""); setSuccess("");
    try {
      if (editingId) await updateFAQ(editingId, input); else await createFAQ(input);
      setFormOpen(false); setEditingId(null); setForm(blankForm); setSuccess(editingId ? "FAQ updated successfully." : "FAQ added successfully."); await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save FAQ."); }
    finally { setSaving(false); }
  }

  async function toggleActive(faq: FAQ) {
    setBusyId(faq.id); setError(""); setSuccess("");
    try { await updateFAQ(faq.id, { question: faq.question, answer: faq.answer, is_active: !faq.is_active, display_order: faq.display_order }); setSuccess(faq.is_active ? "FAQ deactivated." : "FAQ activated."); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to update FAQ."); }
    finally { setBusyId(null); }
  }

  async function moveFAQ(index: number, direction: -1 | 1) {
    const other = index + direction;
    if (other < 0 || other >= faqs.length) return;
    const first = faqs[index]; const second = faqs[other];
    setBusyId(first.id); setError(""); setSuccess("");
    try {
      await updateFAQ(first.id, { question: first.question, answer: first.answer, is_active: first.is_active, display_order: second.display_order });
      await updateFAQ(second.id, { question: second.question, answer: second.answer, is_active: second.is_active, display_order: first.display_order });
      setSuccess("FAQ display order updated."); await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to change FAQ order."); await load(); }
    finally { setBusyId(null); }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id); setError(""); setSuccess("");
    try { await deleteFAQ(deleteTarget.id); setSuccess("FAQ deleted successfully."); setDeleteTarget(null); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to delete FAQ."); }
    finally { setBusyId(null); }
  }

  return (
    <section className="space-y-5" aria-labelledby="faq-admin-title">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 id="faq-admin-title" className="font-heading text-3xl font-semibold text-[#084C2B]">FAQ Management</h1><p className="mt-1 text-sm text-[#68736B]">Manage the questions visitors see on the Hotel Hiland homepage.</p></div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-[#E4E1D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#084C2B] hover:bg-[#F7F5EF] disabled:opacity-50"><RefreshCw size={15} className={loading ? "animate-spin" : ""} />Refresh</button>
          <button type="button" onClick={beginAdd} className="inline-flex items-center gap-2 rounded-full bg-[#084C2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B6E3D]"><Plus size={16} />Add FAQ</button>
        </div>
      </div>

      {error && <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"><AlertCircle size={17} /><span className="flex-1">{error}</span><button type="button" aria-label="Dismiss error" onClick={() => setError("")}><X size={15} /></button></div>}
      {success && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><CheckCircle2 size={17} /><span className="flex-1">{success}</span><button type="button" aria-label="Dismiss success" onClick={() => setSuccess("")}><X size={15} /></button></div>}

      {formOpen && <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#E4E1D8] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between"><h2 className="font-heading text-xl font-semibold text-[#084C2B]">{editingId ? "Edit FAQ" : "Add FAQ"}</h2><button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="rounded-full p-2 text-[#68736B] hover:bg-[#F7F5EF]"><X size={17} /></button></div>
        <label className="block text-sm font-semibold text-[#202923]">Question<input required maxLength={500} value={form.question} onChange={(event) => setForm({ ...form, question: event.target.value })} placeholder="Enter the question" className="mt-2 h-11 w-full rounded-xl border border-[#E4E1D8] px-3.5 font-normal outline-none focus:border-[#0B6E3D]" /></label>
        <label className="block text-sm font-semibold text-[#202923]">Answer<textarea required rows={5} value={form.answer} onChange={(event) => setForm({ ...form, answer: event.target.value })} placeholder="Enter the answer" className="mt-2 w-full resize-y rounded-xl border border-[#E4E1D8] px-3.5 py-3 font-normal outline-none focus:border-[#0B6E3D]" /></label>
        <label className="flex items-center gap-2 text-sm font-medium text-[#202923]"><input type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} className="h-4 w-4 accent-[#0B6E3D]" />Show on public website</label>
        <div className="flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} disabled={saving} className="rounded-full border border-[#E4E1D8] px-5 py-2.5 text-sm font-semibold text-[#202923]">Cancel</button><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#0B6E3D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#084C2B] disabled:opacity-60">{saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}{saving ? "Saving..." : editingId ? "Save Changes" : "Add FAQ"}</button></div>
      </form>}

      <div className="overflow-hidden rounded-2xl border border-[#E4E1D8] bg-white shadow-sm">
        <div className="border-b border-[#E4E1D8] bg-[#F7F5EF]/70 px-5 py-4"><h2 className="font-heading text-xl font-semibold text-[#084C2B]">All FAQs</h2><p className="mt-0.5 text-xs text-[#68736B]">{faqs.length} {faqs.length === 1 ? "question" : "questions"} · active questions appear on the website</p></div>
        {loading ? <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#68736B]"><Loader2 size={19} className="animate-spin text-[#B8955A]" />Loading FAQs...</div> : faqs.length === 0 ? <div className="p-12 text-center"><CircleHelp size={28} className="mx-auto mb-3 text-[#B8955A]" /><p className="font-heading text-lg font-semibold text-[#084C2B]">No FAQs yet</p><p className="mt-1 text-sm text-[#68736B]">Add a question and answer to get started.</p><button type="button" onClick={beginAdd} className="mt-4 rounded-full bg-[#084C2B] px-5 py-2 text-sm font-semibold text-white">Add FAQ</button></div> : <ul className="divide-y divide-[#E4E1D8]">{faqs.map((faq, index) => <li key={faq.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:gap-4"><div className="flex min-w-0 flex-1 gap-3"><span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F7F5EF] text-xs font-bold text-[#084C2B]">{index + 1}</span><div className="min-w-0"><p className="font-semibold text-[#084C2B]">{faq.question}</p><p className="mt-1 whitespace-pre-line text-sm leading-6 text-[#68736B]">{faq.answer}</p><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${faq.is_active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>{faq.is_active ? "Active" : "Inactive"}</span></div></div><div className="flex items-center gap-1 sm:shrink-0 sm:justify-end">
          <button type="button" title="Move up" aria-label={`Move FAQ ${index + 1} up`} disabled={index === 0 || busyId !== null} onClick={() => void moveFAQ(index, -1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] text-[#084C2B] hover:bg-[#F7F5EF] disabled:opacity-35"><ArrowUp size={15} /></button>
          <button type="button" title="Move down" aria-label={`Move FAQ ${index + 1} down`} disabled={index === faqs.length - 1 || busyId !== null} onClick={() => void moveFAQ(index, 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] text-[#084C2B] hover:bg-[#F7F5EF] disabled:opacity-35"><ArrowDown size={15} /></button>
          <button type="button" title="Edit FAQ" aria-label={`Edit: ${faq.question}`} disabled={busyId !== null} onClick={() => beginEdit(faq)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] text-[#084C2B] hover:bg-[#F7F5EF] disabled:opacity-50"><Pencil size={15} /></button>
          <button type="button" title={faq.is_active ? "Deactivate FAQ" : "Activate FAQ"} aria-label={faq.is_active ? `Deactivate: ${faq.question}` : `Activate: ${faq.question}`} disabled={busyId !== null} onClick={() => void toggleActive(faq)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E1D8] text-[#B8955A] hover:bg-[#F7F5EF] disabled:opacity-50">{busyId === faq.id ? <Loader2 size={15} className="animate-spin" /> : <Power size={15} />}</button>
          <button type="button" title="Delete FAQ" aria-label={`Delete: ${faq.question}`} disabled={busyId !== null} onClick={() => setDeleteTarget(faq)} className="flex h-9 w-9 items-center justify-center rounded-full border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"><Trash2 size={15} /></button>
        </div></li>)}</ul>}
      </div>

      {deleteTarget && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget && busyId === null) setDeleteTarget(null); }}><div role="dialog" aria-modal="true" aria-labelledby="delete-faq-title" className="w-full max-w-md rounded-2xl border border-[#E4E1D8] bg-white p-6 shadow-2xl"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600"><Trash2 size={22} /></div><h2 id="delete-faq-title" className="font-heading text-xl font-semibold text-[#084C2B]">Delete this FAQ?</h2><p className="mt-2 text-sm leading-6 text-[#68736B]">This will permanently delete “{deleteTarget.question}”.</p><div className="mt-6 flex justify-end gap-2"><button type="button" disabled={busyId !== null} onClick={() => setDeleteTarget(null)} className="rounded-full border border-[#E4E1D8] px-5 py-2.5 text-sm font-semibold">Cancel</button><button type="button" disabled={busyId !== null} onClick={() => void confirmDelete()} className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busyId === deleteTarget.id && <Loader2 size={15} className="animate-spin" />}Delete FAQ</button></div></div></div>}
    </section>
  );
}
