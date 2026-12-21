import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminHeading, AdminLoading } from "@/components/admin/AdminParts";
import DeleteButton from "@/components/admin/DeleteButton";
import InquiryEditForm from "@/components/admin/InquiryEditForm";
import { formatDate } from "@/lib/formatInquiry";
import { parseInquiryId } from "@/lib/inquiryValidation";
import { getInquiry } from "../data";

export default function AdminInquiryPage({
  params,
}: PageProps<"/admin/[id]">) {
  return (
    <>
      <Link
        href="/admin"
        className="text-[14px] font-semibold text-brand-navy hover:underline"
      >
        ← Back to list / 목록으로
      </Link>
      <Suspense fallback={<AdminLoading />}>
        <InquiryDetail params={params} />
      </Suspense>
    </>
  );
}

async function InquiryDetail({
  params,
}: Pick<PageProps<"/admin/[id]">, "params">) {
  // 숫자가 아닌 주소(/admin/abc)는 DB에 묻지 않고 바로 404로 보낸다.
  const id = parseInquiryId((await params).id);
  if (id === null) notFound();

  const inquiry = await getInquiry(id);
  if (!inquiry) notFound();

  return (
    <div className="mt-4 max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <AdminHeading en={`Inquiry #${inquiry.id}`} ko="문의 상세" />
          <p className="mt-1 text-[14px] text-brand-body">
            Received / 접수일시: {formatDate(inquiry.createdAt)}
          </p>
        </div>
        <DeleteButton id={inquiry.id} />
      </div>

      <div className="mt-6">
        {/* id를 key로 써서 다른 문의로 이동하면 폼 상태를 새로 만든다. */}
        <InquiryEditForm key={inquiry.id} inquiry={inquiry} />
      </div>
    </div>
  );
}
