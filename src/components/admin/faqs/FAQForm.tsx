"use client";

import { Loader2, Save, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { FAQ, FAQInput } from "@/types/faq";

interface FAQFormProps {
  faq: FAQ | null;
  saving: boolean;
  onSave: (input: Pick<FAQInput, "question" | "answer" | "is_active">) => Promise<void>;
  onCancel: () => void;
}

export default function FAQForm({ faq, saving, onSave, onCancel }: FAQFormProps) {
  const [question, setQuestion] = useState(faq?.question ?? "");
  const [answer, setAnswer] = useState(faq?.answer ?? "");
  const [isActive, setIsActive] = useState(faq?.is_active ?? true);
  const [validationError, setValidationError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    const trimmedAnswer = answer.trim();
    if (!trimmedQuestion || !trimmedAnswer) {
      setValidationError("Enter both a question and an answer.");
      return;
    }
    setValidationError("");
    await onSave({ question: trimmedQuestion, answer: trimmedAnswer, is_active: isActive });
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4 rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">{faq ? "Edit FAQ" : "Add FAQ"}</h2>
        <button type="button" onClick={onCancel} disabled={saving} aria-label="Close form" className="rounded-full p-2 text-[#68736B] dark:text-[#A6B2A8] hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:opacity-50"><X size={17} /></button>
      </div>
      {validationError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{validationError}</p>}
      <label className="block text-sm font-semibold text-[#202923] dark:text-[#F1F0E8]">Question
        <input required maxLength={500} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Enter the question" className="mt-2 h-11 w-full rounded-xl border border-[#E4E1D8] dark:border-[#34453A] px-3.5 font-normal outline-none focus:border-[#0B6E3D] dark:focus:border-[#3F7354]" />
      </label>
      <label className="block text-sm font-semibold text-[#202923] dark:text-[#F1F0E8]">Answer
        <textarea required rows={5} value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Enter the answer" className="mt-2 w-full resize-y rounded-xl border border-[#E4E1D8] dark:border-[#34453A] px-3.5 py-3 font-normal outline-none focus:border-[#0B6E3D] dark:focus:border-[#3F7354]" />
      </label>
      <label className="flex items-center gap-2 text-sm font-medium text-[#202923] dark:text-[#F1F0E8]"><input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} className="h-4 w-4 accent-[#0B6E3D]" />Show on public website</label>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={saving} className="rounded-full border border-[#E4E1D8] dark:border-[#34453A] px-5 py-2.5 text-sm font-semibold text-[#202923] dark:text-[#F1F0E8] disabled:opacity-50">Cancel</button>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#0B6E3D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#084C2B] disabled:opacity-60">{saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}{saving ? "Saving..." : faq ? "Save Changes" : "Add FAQ"}</button>
      </div>
    </form>
  );
}
