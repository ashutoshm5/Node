import { useEffect, useRef, useState, type FormEvent } from 'react';

type SenderType = 'individual' | 'company';

const SERVICE_OPTIONS = ['Workshops', 'Community events', 'Mentorship'] as const;
type ServiceOption = (typeof SERVICE_OPTIONS)[number];

const assetPathPrefix = '/assets';
const imgChevronClosed = `${assetPathPrefix}/995718fc0a624da3.svg`;
const imgChevronOpen = `${assetPathPrefix}/b3ff76c94d597d50.svg`;
const imgPaperPlane = `${assetPathPrefix}/254118e5fba18673.svg`;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactSection() {
  const [name, setName] = useState('');
  const [senderType, setSenderType] = useState<SenderType>('individual');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState<ServiceOption | ''>('');
  const [message, setMessage] = useState('');
  const [servicesOpen, setServicesOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!servicesOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setServicesOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setServicesOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [servicesOpen]);

  const clearError = () => {
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const missingRequired =
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !service ||
      !message.trim() ||
      (senderType === 'company' && !companyName.trim());

    if (missingRequired) {
      setErrorMessage('Complete all required fields before submitting.');
      return;
    }

    if (!EMAIL_PATTERN.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setErrorMessage('');
    setServicesOpen(false);
    setSubmitted(true);
  };

  const resetForm = () => {
    setName('');
    setSenderType('individual');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setService('');
    setMessage('');
    setServicesOpen(false);
    setErrorMessage('');
    setSubmitted(false);
  };

  const labelClass =
    'block font-sans text-[15px] font-semibold leading-[20px] text-[#071d19] mb-[9px]';
  const fieldBaseClass =
    'w-full rounded-[13px] bg-[#aefce8] pl-[17px] pr-[16px] font-sans text-[15px] font-medium text-[#071d19] placeholder:text-[#28574f] transition-colors duration-150 focus:bg-[#e7fff8] focus:outline-none focus:ring-2 focus:ring-[#071d19]/25';

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate overflow-x-clip bg-transparent px-5 pt-10 pb-24 text-white sm:pb-28"
    >
      <div className="relative z-10 mx-auto w-full max-w-[680px]">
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
          className="relative mt-10 rounded-[26px] bg-[#5afad6] p-7 text-[#071d19] shadow-[0_24px_64px_rgba(0,0,0,0.45)] sm:p-9"
        >
          {submitted ? (
            <div
              className="flex min-h-[416px] flex-col items-center justify-center py-6 text-center"
              role="status"
              aria-live="polite"
            >
              <div
                aria-hidden="true"
                className="flex size-[68px] shrink-0 items-center justify-center rounded-[34px] bg-[#071d19]"
              >
                <span className="font-sans text-[32px] font-medium leading-none text-[#5afad6]">
                  ✓
                </span>
              </div>

              <h3 className="mt-[18px] font-sans text-[29px] font-semibold leading-tight text-[#071d19]">
                Request received
              </h3>

              <p className="mt-[18px] max-w-[360px] font-sans text-[15px] leading-[23px] font-normal text-[#071d19]">
                Thanks for reaching out, <span className="font-semibold">{name.trim()}</span>. We’ll
                be in touch about your request at{' '}
                <span className="font-semibold">{email.trim()}</span> soon.
              </p>

              <p className="mt-[18px] font-sans text-[15px] font-semibold leading-normal text-[#071d19]">
                {service}
                {senderType === 'company' && companyName.trim()
                  ? ` · ${companyName.trim()}`
                  : ''}
              </p>

              <button
                type="button"
                onClick={resetForm}
                className="mt-8 inline-flex h-[56px] cursor-pointer items-center gap-[13px] rounded-[28px] bg-[#fafffd] pl-[6px] pr-[24px] font-sans text-[16px] font-semibold text-[#071d19] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span className="flex size-[44px] shrink-0 items-center justify-center rounded-[22px] bg-[#051311]">
                  <img
                    alt=""
                    src={imgPaperPlane}
                    width={22}
                    height={22}
                    className="block size-[22px] shrink-0"
                  />
                </span>
                <span>Send another</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="relative space-y-[22px]">
              {/* Invisible dismiss layer inside card when service dropdown is open */}
              {servicesOpen && (
                <button
                  type="button"
                  aria-label="Close services menu"
                  onClick={() => setServicesOpen(false)}
                  className="fixed inset-0 z-10 cursor-default bg-transparent"
                />
              )}

              <div className="grid grid-cols-1 gap-[22px] sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className={labelClass}>
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearError();
                    }}
                    placeholder="Enter your name"
                    className={`${fieldBaseClass} h-[60px]`}
                  />
                </div>

                <div>
                  <span className={labelClass}>Company or Individual</span>
                  <div
                    role="group"
                    aria-label="Company or Individual"
                    className="grid h-[60px] grid-cols-2 gap-[6px] rounded-[13px] bg-[#aefce8] p-[6px]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSenderType('individual');
                        clearError();
                      }}
                      aria-pressed={senderType === 'individual'}
                      className={`cursor-pointer rounded-[9px] font-sans text-[15px] transition-colors duration-150 ${
                        senderType === 'individual'
                          ? 'bg-[#071d19] font-semibold text-[#fafffd]'
                          : 'font-medium text-[#28574f] hover:text-[#071d19]'
                      }`}
                    >
                      Individual
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSenderType('company');
                        clearError();
                      }}
                      aria-pressed={senderType === 'company'}
                      className={`cursor-pointer rounded-[9px] font-sans text-[15px] transition-colors duration-150 ${
                        senderType === 'company'
                          ? 'bg-[#071d19] font-semibold text-[#fafffd]'
                          : 'font-medium text-[#28574f] hover:text-[#071d19]'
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
                    required
                    value={companyName}
                    onChange={(e) => {
                      setCompanyName(e.target.value);
                      clearError();
                    }}
                    placeholder="Organization or startup name"
                    className={`${fieldBaseClass} h-[60px]`}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-[22px] sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-email" className={labelClass}>
                    Mail ID
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError();
                    }}
                    placeholder="you@example.com"
                    className={`${fieldBaseClass} h-[60px]`}
                  />
                </div>

                <div>
                  <label htmlFor="contact-phone" className={labelClass}>
                    Your phone
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearError();
                    }}
                    placeholder="Enter your phone number"
                    className={`${fieldBaseClass} h-[60px]`}
                  />
                </div>
              </div>

              {/* Custom Services dropdown matching Figma 02 Services */}
              <div ref={dropdownRef} className="relative z-20">
                <span id="contact-services-label" className={labelClass}>
                  Services
                </span>

                {servicesOpen && (
                  <div
                    role="listbox"
                    aria-labelledby="contact-services-label"
                    className="absolute right-0 bottom-[68px] left-0 z-30 flex flex-col gap-[2px] rounded-[15px] bg-[#071d19] p-[8px] shadow-[0_18px_40px_rgba(5,19,17,0.4)]"
                  >
                    {SERVICE_OPTIONS.map((option) => {
                      const isSelected = service === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setService(option);
                            setServicesOpen(false);
                            clearError();
                          }}
                          className={`flex h-[48px] w-full cursor-pointer items-center justify-between rounded-[9px] px-[14px] text-left font-sans text-[15px] font-medium transition-colors duration-150 ${
                            isSelected
                              ? 'bg-[#174239] text-[#5afad6]'
                              : 'bg-[#102f28] text-[#fafffd] hover:bg-[#174239]'
                          }`}
                        >
                          <span>{option}</span>
                          {isSelected && (
                            <span aria-hidden="true" className="text-[14px] text-[#5afad6]">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={servicesOpen}
                  aria-labelledby="contact-services-label contact-services-value"
                  onClick={() => setServicesOpen((open) => !open)}
                  className={`flex h-[60px] w-full cursor-pointer items-center justify-between rounded-[13px] pl-[17px] pr-[16px] text-left font-sans text-[15px] font-medium text-[#071d19] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#071d19]/25 ${
                    servicesOpen ? 'bg-[#e7fff8]' : 'bg-[#aefce8] hover:bg-[#c5fdef]'
                  }`}
                >
                  <span id="contact-services-value">{service || 'Select a service'}</span>
                  <span className="flex shrink-0 items-center justify-center" aria-hidden="true">
                    {servicesOpen ? (
                      <img
                        alt=""
                        src={imgChevronOpen}
                        width={18}
                        height={18}
                        className="block size-[18px]"
                      />
                    ) : (
                      <span className="flex rotate-180 items-center justify-center">
                        <img
                          alt=""
                          src={imgChevronClosed}
                          width={18}
                          height={18}
                          className="block size-[18px]"
                        />
                      </span>
                    )}
                  </span>
                </button>
              </div>

              <div>
                <label htmlFor="contact-message" className={labelClass}>
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    clearError();
                  }}
                  placeholder="Tell us about your idea, question, or collaboration..."
                  className={`${fieldBaseClass} min-h-[112px] resize-y py-4 leading-relaxed`}
                />
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="font-sans text-[14px] font-medium leading-normal text-[#682021]"
                >
                  {errorMessage}
                </p>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  className="inline-flex h-[56px] cursor-pointer items-center gap-[13px] rounded-[28px] bg-[#fafffd] pl-[6px] pr-[26px] font-sans text-[16px] font-semibold text-[#071d19] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span className="flex size-[44px] shrink-0 items-center justify-center rounded-[22px] bg-[#051311]">
                    <img
                      alt=""
                      src={imgPaperPlane}
                      width={22}
                      height={22}
                      className="block size-[22px] shrink-0"
                    />
                  </span>
                  <span>Submit</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
