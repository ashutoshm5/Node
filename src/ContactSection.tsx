import { useState, type FormEvent } from 'react';
import AmbientBackground from './components/AmbientBackground';

type SenderType = 'individual' | 'company';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [senderType, setSenderType] = useState<SenderType>('individual');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetForm = () => {
    setName('');
    setSenderType('individual');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setMessage('');
    setSubmitted(false);
  };

  const inputClass =
    'w-full rounded-xl border border-[#73ffec]/20 bg-white/[0.03] px-4 py-3 font-sans text-[15px] text-white placeholder:text-white/40 transition-colors duration-200 focus:border-[#73ffec] focus:bg-white/[0.05] focus:outline-none';
  const labelClass = 'block font-sans text-[13px] tracking-wide text-[#96efe1] mb-2';

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate overflow-x-clip bg-[#0d0d0d] px-5 pt-16 pb-24 text-white sm:pt-24 sm:pb-28"
    >
      <AmbientBackground />

      <div className="relative z-10 mx-auto w-full max-w-[732px]">
        <header className="text-center" data-scroll-reveal="intro">
          <h2
            id="contact-title"
            className="font-display text-[clamp(1.75rem,3.53vw,45.147px)] leading-normal font-normal tracking-[0.06em]"
          >
            c<span className="text-[#73ffec]">o</span>ntact us
          </h2>
          <p className="mx-auto mt-3 max-w-[560px] font-sans text-[15px] leading-relaxed text-[#c9d8d5]">
            Have an idea, collaboration, or question? Reach out and connect with the{' '}
            <span className="text-[#73ffec]">NODE</span> ecosystem.
          </p>
        </header>

        <div
          data-scroll-reveal="rise"
          className="mt-10 rounded-2xl border border-[#73ffec]/15 bg-[#0a100f]/70 p-6 backdrop-blur-md sm:p-9"
        >
          {submitted ? (
            <div className="py-10 text-center" role="status" aria-live="polite">
              <p className="font-display text-2xl text-[#73ffec]">message received</p>
              <p className="mx-auto mt-3 max-w-[44ch] font-sans text-[15px] leading-relaxed text-[#c9d8d5]">
                Thank you, <span className="text-white">{name || 'builder'}</span>. We have noted
                your message and will reach back at{' '}
                <span className="text-[#73ffec]">{email}</span>.
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="mt-7 inline-flex h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#73ffec]/40 px-7 font-sans text-[14px] text-[#73ffec] transition-colors hover:border-[#73ffec] hover:bg-[#73ffec]/10"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className={labelClass}>
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <span className={labelClass}>Company or Individual</span>
                  <div
                    role="group"
                    aria-label="Company or Individual"
                    className="grid h-[46px] grid-cols-2 rounded-xl border border-[#73ffec]/20 bg-white/[0.03] p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setSenderType('individual')}
                      aria-pressed={senderType === 'individual'}
                      className={`cursor-pointer rounded-lg font-sans text-[14px] transition-colors ${
                        senderType === 'individual'
                          ? 'bg-[#73ffec]/20 text-[#73ffec]'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      Individual
                    </button>
                    <button
                      type="button"
                      onClick={() => setSenderType('company')}
                      aria-pressed={senderType === 'company'}
                      className={`cursor-pointer rounded-lg font-sans text-[14px] transition-colors ${
                        senderType === 'company'
                          ? 'bg-[#73ffec]/20 text-[#73ffec]'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      Company
                    </button>
                  </div>
                </div>
              </div>

              {senderType === 'company' && (
                <div>
                  <label htmlFor="contact-company" className={labelClass}>
                    Company / Organization Name
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Organization or startup name"
                    className={inputClass}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-email" className={labelClass}>
                    Mail ID
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="contact-phone" className={labelClass}>
                    Phone No
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 00000 00000"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className={labelClass}>
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your idea, question, or collaboration..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex h-[48px] cursor-pointer items-center justify-center rounded-full px-9 font-sans text-[16px] font-medium text-black transition-opacity hover:opacity-90"
                  style={{
                    background: 'linear-gradient(to left, #74ffec, #46998e)',
                  }}
                >
                  Send
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
