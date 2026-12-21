"use client";

import { useState, useTransition } from "react";
import { deleteInquiry } from "@/app/admin/actions";

export default function DeleteButton({ id }: { id: number }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    // 되돌릴 수 없으므로 한 번 더 확인한다.
    if (
      !window.confirm(
        "Delete this inquiry? This cannot be undone.\n이 문의를 삭제할까요? 삭제하면 되돌릴 수 없습니다.",
      )
    ) {
      return;
    }
    setError(null);
    startTransition(async () => {
      // 성공하면 서버에서 목록으로 redirect한다.
      const result = await deleteInquiry(id);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="text-right">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="rounded-lg border border-red-300 bg-white px-5 py-2.5 text-[15px] font-bold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-red-500/20 disabled:cursor-wait disabled:opacity-70"
      >
        {isPending ? "Deleting… / 삭제 중…" : "Delete / 삭제"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-[13px] font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
