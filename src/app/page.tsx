import ContactForm from "@/components/ContactForm";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-brand-surface font-sans">
      <main className="mx-auto w-full max-w-3xl px-6 py-20 sm:py-24">
        <section id="contact" aria-labelledby="contact-title">
          <div className="mb-10">
            <p className="text-[13px] font-extrabold tracking-[0.1em] text-brand-green">
              CONTACT · 문의하기
            </p>
            <h2
              id="contact-title"
              className="mt-3 text-[26px] font-extrabold leading-tight tracking-[-0.01em] text-brand-ink sm:text-[32px]"
            >
              Contact Us
              <span className="ml-2 text-brand-body/70">문의하기</span>
            </h2>
            <p className="mt-4 text-[16.5px] leading-relaxed text-brand-body">
              Leave us a message and our team will get back to you.
              <span className="block">
                궁금한 점을 남겨주시면 담당자가 확인 후 연락드립니다.
              </span>
            </p>
          </div>
          <ContactForm />
        </section>
      </main>
    </div>
  );
}
