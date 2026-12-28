"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Plus, RefreshCw, X } from "lucide-react";
import FAQForm from "@/components/admin/faqs/FAQForm";
import FAQList from "@/components/admin/faqs/FAQList";
import { createFAQ, deleteFAQ, getFAQs, updateFAQ } from "@/services/faq.service";
import type { FAQ, FAQInput } from "@/types/faq";
import Pagination from "@/components/shared/Pagination";

export default function FAQManager() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setFaqs(await getFAQs());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load FAQs.");
    } finally {
      setLoading(false);
    }
  }, []);
  const totalPages = Math.ceil(faqs.length / pageSize);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  const visibleFAQs = faqs.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    let active = true;

    async function fetchInitialFAQs() {
      try {
        const data = await getFAQs();
        if (!active) return;
        setFaqs(data);
        setError("");
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load FAQs.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchInitialFAQs();
    return () => {
      active = false;
    };
  }, []);

  function beginAdd() {
    setEditingFAQ(null);
    setFormOpen(true);
    setError("");
    setSuccess("");
  }

  function beginEdit(faq: FAQ) {
    setEditingFAQ(faq);
    setFormOpen(true);
    setError("");
    setSuccess("");
  }

  async function saveFAQ(fields: Pick<FAQInput, "question" | "answer" | "is_active">) {
    const displayOrder = editingFAQ?.display_order ?? (faqs.length ? Math.max(...faqs.map((faq) => faq.display_order)) + 1 : 1);
    const input: FAQInput = { ...fields, display_order: displayOrder };
    const wasEditing = Boolean(editingFAQ);
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      if (editingFAQ) await updateFAQ(editingFAQ.id, input);
      else await createFAQ(input);
      setFormOpen(false);
      setEditingFAQ(null);
      setSuccess(wasEditing ? "FAQ updated successfully." : "FAQ added successfully.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save FAQ.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(faq: FAQ) {
    setBusyId(faq.id);
    setError("");
    setSuccess("");
    try {
      await updateFAQ(faq.id, { question: faq.question, answer: faq.answer, is_active: !faq.is_active, display_order: faq.display_order });
      setSuccess(faq.is_active ? "FAQ deactivated." : "FAQ activated.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update FAQ.");
    } finally {
      setBusyId(null);
    }
  }

  async function moveFAQ(index: number, direction: -1 | 1) {
    const otherIndex = index + direction;
    if (otherIndex < 0 || otherIndex >= faqs.length) return;
    const current = faqs[index];
    const other = faqs[otherIndex];
    if (!current || !other) return;
    setBusyId(current.id);
    setError("");
    setSuccess("");
    try {
      await updateFAQ(current.id, { question: current.question, answer: current.answer, is_active: current.is_active, display_order: other.display_order });
      await updateFAQ(other.id, { question: other.question, answer: other.answer, is_active: other.is_active, display_order: current.display_order });
      setSuccess("FAQ display order updated.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to change FAQ order.");
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function removeFAQ(faq: FAQ): Promise<boolean> {
    setBusyId(faq.id);
    setError("");
    setSuccess("");
    try {
      await deleteFAQ(faq.id);
      setSuccess("FAQ deleted successfully.");
      await load();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete FAQ.");
      return false;
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5" aria-labelledby="faq-admin-title">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 id="faq-admin-title" className="font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">FAQ Management</h1><p className="mt-1 text-sm text-[#68736B] dark:text-[#A6B2A8]">Manage the questions visitors see on the Hotel Hiland homepage.</p></div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-4 py-2.5 text-sm font-semibold text-[#084C2B] dark:text-[#E7EFE9] hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:opacity-50"><RefreshCw size={15} className={loading ? "animate-spin" : ""} />Refresh</button>
          <button type="button" onClick={beginAdd} className="inline-flex items-center gap-2 rounded-full bg-[#084C2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B6E3D]"><Plus size={16} />Add FAQ</button>
        </div>
      </div>
      {error && <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-4 py-3 text-sm text-red-700 dark:text-red-300"><AlertCircle size={17} /><span className="flex-1">{error}</span><button type="button" aria-label="Dismiss error" onClick={() => setError("")}><X size={15} /></button></div>}
      {success && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300"><CheckCircle2 size={17} /><span className="flex-1">{success}</span><button type="button" aria-label="Dismiss success" onClick={() => setSuccess("")}><X size={15} /></button></div>}
      {formOpen && <FAQForm key={editingFAQ?.id ?? "new-faq"} faq={editingFAQ} saving={saving} onSave={saveFAQ} onCancel={() => { if (!saving) setFormOpen(false); }} />}
      <FAQList faqs={visibleFAQs} totalCount={faqs.length} startIndex={(page - 1) * pageSize} loading={loading} busyId={busyId} onAdd={beginAdd} onEdit={beginEdit} onToggleActive={(faq) => void toggleActive(faq)} onMove={(index, direction) => void moveFAQ(index, direction)} onDelete={removeFAQ} />
      <Pagination currentPage={page} pageSize={pageSize} totalItems={faqs.length} onPageChange={setCurrentPage} />
    </section>
  );
}
