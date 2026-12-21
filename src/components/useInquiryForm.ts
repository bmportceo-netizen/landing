import { startTransition, useActionState, type FormEvent } from "react";
import type { InquiryField, InquiryFormState } from "@/lib/inquiryValidation";

// 문의 폼과 관리자 수정 폼이 함께 쓰는 제출/오류 표시 로직. (클라이언트 컴포넌트에서만 사용)

const initialState: InquiryFormState = { status: "idle" };

type InquiryAction = (
  prevState: InquiryFormState,
  formData: FormData,
) => Promise<InquiryFormState>;

export function useInquiryForm(action: InquiryAction) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const invalid = (field: InquiryField) =>
    errors[field]
      ? { "aria-invalid": true, "aria-describedby": `${field}-error` }
      : {};

  // form의 action 속성 대신 onSubmit에서 액션을 부른다.
  // (action 속성을 쓰면 React가 제출 뒤 입력값을 비워서, 검증 오류가 나도 내용이 사라진다)
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return { state, isPending, errors, invalid, handleSubmit };
}
