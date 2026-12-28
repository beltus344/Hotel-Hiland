"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  RefreshCw,
  Trash2,
  Phone,
} from "lucide-react";
import Pagination from "@/components/shared/Pagination";

import type { ContactMessage } from "@/types/contact-message";
import {
  deleteContactMessage,
  getContactMessages,
  updateContactMessageStatus,
} from "@/services/contact-message.service";

export default function ContactMessagesManager() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getContactMessages();
      setMessages(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load messages."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitialMessages() {
      try {
        const data = await getContactMessages();
        if (!active) return;
        setMessages(data);
        setError("");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load messages."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchInitialMessages();
    return () => {
      active = false;
    };
  }, []);

  async function handleReadStatus(message: ContactMessage) {
    try {
      setUpdatingId(message.id);
      setError("");

      await updateContactMessageStatus(message.id, !message.is_read);

      setMessages((previous) =>
        previous.map((item) =>
          item.id === message.id
            ? { ...item, is_read: !message.is_read }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update message."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this message?"
    );

    if (!confirmed) return;

    try {
      setUpdatingId(id);
      setError("");

      await deleteContactMessage(id);

      setMessages((previous) =>
        previous.filter((message) => message.id !== id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete message."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const unreadCount = messages.filter((message) => !message.is_read).length;
  const readCount = messages.length - unreadCount;
  const totalPages = Math.ceil(messages.length / pageSize);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  const visibleMessages = messages.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#68736B] dark:text-[#A6B2A8]">
              Total Messages
            </p>
            <Inbox className="text-[#B8955A]" size={20} />
          </div>
          <p className="mt-3 font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            {messages.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#68736B] dark:text-[#A6B2A8]">
              Unread
            </p>
            <Mail className="text-amber-600 dark:text-amber-300" size={20} />
          </div>
          <p className="mt-3 font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            {unreadCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#68736B] dark:text-[#A6B2A8]">
              Read
            </p>
            <CheckCircle2 className="text-emerald-600 dark:text-emerald-300" size={20} />
          </div>
          <p className="mt-3 font-heading text-3xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            {readCount}
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* Messages */}
      <div className="overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E1D8] dark:border-[#34453A] px-5 py-4">
          <div>
            <h2 className="font-heading text-xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              Contact Messages
            </h2>
            <p className="mt-1 text-xs text-[#68736B] dark:text-[#A6B2A8]">
              Messages received through the website contact form.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadMessages()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] px-4 py-2 text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9] hover:border-[#B8955A] disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3 p-12 text-sm text-[#68736B] dark:text-[#A6B2A8]">
            <Loader2 size={24} className="animate-spin text-[#B8955A]" />
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="p-12 text-center">
            <Mail size={30} className="mx-auto mb-3 text-[#B8955A]" />
            <h3 className="font-heading text-lg font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
              No messages yet
            </h3>
            <p className="mt-1 text-sm text-[#68736B] dark:text-[#A6B2A8]">
              New contact form messages will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] text-[11px] font-bold uppercase tracking-wider text-[#68736B] dark:text-[#A6B2A8]">
                <tr>
                  <th className="px-5 py-3">Sender</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Message</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E4E1D8]">
                {visibleMessages.map((message) => {
                  const isUpdating = updatingId === message.id;

                  return (
                    <tr
                      key={message.id}
                      className={`transition-colors hover:bg-[#F7F5EF]/60 dark:hover:bg-[#111A15]/60 ${
                        !message.is_read ? "bg-amber-50/30 dark:bg-amber-950/30" : ""
                      }`}
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
                          {message.name}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <a
                          href={`mailto:${message.email}`}
                          className="block text-[#0B6E3D] dark:text-[#80C99A] hover:underline"
                        >
                          {message.email}
                        </a>
                        <a
                          href={`tel:${message.phone}`}
                          className="mt-1 inline-flex items-center gap-1 text-xs text-[#68736B] dark:text-[#A6B2A8] hover:text-[#084C2B] dark:hover:text-[#E7EFE9]"
                        >
                          <Phone size={12} />
                          {message.phone}
                        </a>
                      </td>

                      <td className="max-w-[280px] px-5 py-4 text-[#68736B] dark:text-[#A6B2A8]">
                        <p className="whitespace-pre-wrap break-words">
                          {message.message}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#68736B] dark:text-[#A6B2A8]">
                        {new Date(message.created_at).toLocaleString("en-IN")}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            message.is_read
                              ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                              : "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {message.is_read ? "Read" : "Unread"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            title={
                              message.is_read ? "Mark unread" : "Mark read"
                            }
                            disabled={isUpdating}
                            onClick={() => void handleReadStatus(message)}
                            className="rounded-lg border border-[#E4E1D8] dark:border-[#34453A] p-2 text-[#084C2B] dark:text-[#E7EFE9] hover:bg-[#F7F5EF] dark:hover:bg-[#111A15] disabled:opacity-50"
                          >
                            {isUpdating ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : message.is_read ? (
                              <Mail size={16} />
                            ) : (
                              <MailOpen size={16} />
                            )}
                          </button>

                          <button
                            type="button"
                            title="Delete message"
                            disabled={isUpdating}
                            onClick={() => void handleDelete(message.id)}
                            className="rounded-lg border border-red-200 dark:border-red-900 p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination
        currentPage={page}
        pageSize={pageSize}
        totalItems={messages.length}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
