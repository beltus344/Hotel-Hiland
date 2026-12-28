"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(totalItems / pageSize);

  if (totalPages <= 1) return null;

  const firstItem = (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col gap-3 rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-center text-xs text-[#68736B] dark:text-[#A6B2A8] sm:text-left">
        Showing {firstItem}–{lastItem} of {totalItems}
      </p>
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 rounded-full border border-[#E4E1D8] dark:border-[#34453A] px-3 py-2 text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9] transition hover:border-[#B8955A] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={15} />
          Previous
        </button>
        <span aria-live="polite" className="whitespace-nowrap text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
          Page {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 rounded-full border border-[#E4E1D8] dark:border-[#34453A] px-3 py-2 text-xs font-semibold text-[#084C2B] dark:text-[#E7EFE9] transition hover:border-[#B8955A] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ChevronRight size={15} />
        </button>
      </div>
    </nav>
  );
}
