"use client";

import LoginForm from "@/components/LoginForm";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Fingerprint, Hand, Lock, Phone, ShieldCheck } from "lucide-react";

/**
 * Round app emblem. The image fills the emblem exactly: its width and height
 * come from the className passed in (e.g. size-16). Replace public/emblem.png
 * with the real logo to change it everywhere on this page.
 */
const Emblem = ({ className = "" }: { className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src="/emblem.png"
    alt="HRMS emblem"
    className={`shrink-0 rounded-full object-cover ${className}`}
  />
);

/** The round "Human Resource Management System" wordmark used top-left. */
const BrandMark = ({ emblemClass = "size-14" }: { emblemClass?: string }) => (
  <div className="flex items-center gap-3">
    <Emblem className={emblemClass} />
    <p className="text-sm font-semibold leading-tight lg:text-base">
      Human
      <br />
      Resource
      <br />
      Management
      <br />
      System
    </p>
  </div>
);

/** Small two-column block of helper links shown under the login card. */
const HelpLinks = () => (
  <div className="mt-5 space-y-3 text-sm">
    <a
      href="#"
      className="flex items-center justify-center gap-1 text-center font-bold text-lightMaroon hover:underline"
    >
      👉 Click here to access APAR Module
    </a>

    <div className="grid grid-cols-2 gap-x-6 gap-y-2 pt-1">
      <a href="#" className="text-primary hover:underline">
        Need Help for Login?
      </a>
      <a href="#" className="text-right text-primary hover:underline">
        Forgot Password?
      </a>
      <a href="#" className="text-primary hover:underline">
        Retired Employee Registration
      </a>
      <a href="#" className="flex items-center justify-end gap-1 text-lightMaroon hover:underline">
        👉 Notices
      </a>
      <a href="#" className="text-primary hover:underline">
        CGA Application Registration
      </a>
    </div>

    {/* Scrolling notice, like the reference footer line. */}
    <div className="marquee-mask overflow-hidden pt-1 text-sm font-bold text-lightMaroon">
      <span className="animate-marquee">
        Visit www.hrms.indianrailways.gov.in to access the HRMS application. In case of any
        data-privacy complaint, please send an email to dataprivacy.grievance@example.in
      </span>
    </div>
  </div>
);

/** Orange "IR-HRMS Helpline" pill button. */
const HelplineButton = ({ className = "" }: { className?: string }) => (
  <button
    type="button"
    className={`flex items-center gap-2 rounded-md bg-amber-500 px-5 py-3 text-base font-bold text-white shadow-lg transition hover:bg-amber-600 ${className}`}
  >
    <Phone className="size-5" />
    IR-HRMS Helpline
  </button>
);

export default function LoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Backdrop. Phones: a short blue header band. Desktop: blue left half,
          plain right half with a large blue circle at the edge. */}
      <div
        className="absolute left-0 top-0 h-28 w-full bg-primary lg:inset-y-0 lg:h-auto lg:w-1/2"
        aria-hidden
      />
      <div
        className="absolute -right-56 top-1/2 hidden size-[30rem] -translate-y-1/2 rounded-full bg-primary/90 min-[1200px]:block"
        aria-hidden
      />

      <div className="absolute right-4 top-4 z-30 rounded-full bg-background/90 shadow-sm">
        <ThemeToggle />
      </div>

      <div className="relative z-10 grid min-h-screen grid-cols-1 content-start lg:content-stretch lg:grid-cols-[1fr_minmax(0,30rem)_1fr]">
        {/* LEFT: brand, welcome, helpline, footer */}
        <section className="hidden flex-col px-6 py-6 text-primary-foreground lg:flex lg:px-8">
          <BrandMark emblemClass="size-16" />

          <div className="mt-20">
            <h2 className="text-2xl font-medium lg:text-3xl">Welcome to HRMS Application</h2>
            <p className="mt-2 text-base text-primary-foreground/90">for Indian Railways</p>
          </div>

          <HelplineButton className="mt-16 w-fit" />

          <div className="mt-auto space-y-1 pt-10 text-xs text-primary-foreground/90">
            <p>Version : 3.4.5 · HRMS</p>
            <p>
              Languages : English <span className="font-semibold">हिन्दी</span>
            </p>
            <p>Copyright @ 2026 Centre For Railway Information Systems. All Rights Reserved.</p>
            <p>
              In case of any data-privacy complaint, please send an email to{" "}
              <span className="font-semibold">dataprivacy.grievance@example.in</span>
            </p>
          </div>
        </section>

        {/* CENTER: white login card */}
        <section className="flex justify-center px-3 pb-10 pt-6 lg:items-stretch lg:px-4 lg:py-0">
          <div className="relative w-full max-w-md rounded-2xl bg-card px-5 py-7 shadow-xl shadow-primary/20 ring-1 ring-border/60 sm:p-8 lg:my-0 lg:flex lg:max-w-none lg:flex-col lg:justify-center lg:rounded-none lg:px-10">
            {/* Mobile brand sits above the card body, over the blue band. */}
            <div className="mb-6 flex justify-center text-primary lg:hidden">
              <Emblem className="size-14" />
            </div>

            <LoginForm role="user" />

            <HelpLinks />
          </div>
        </section>

        {/* RIGHT: emblem + password-security message + graphics */}
        <section className="relative hidden flex-col items-center px-8 py-8 text-center lg:flex">
          <Emblem className="size-44 shadow-xl" />

          <div className="mt-8 flex w-full items-start justify-between gap-4">
            <div className="text-left">
              <p className="text-2xl font-extrabold uppercase leading-snug tracking-wide text-primary">
                Your
                <br />
                password
                <br />
                is your
                <br />
                first
                <br />
                defense!
              </p>
              <p className="mt-5 max-w-[14rem] text-lg font-medium italic leading-snug text-emerald-600">
                Use strong, unique passwords &amp; enable two-factor authentication.
              </p>
              <p className="mt-5 text-base font-bold text-lightMaroon">DON&apos;T LET HACKERS IN!</p>
            </div>

            {/* Security graphic built from icons: fingerprint, hacker, lock, shield. */}
            <div className="relative mt-2 size-48 shrink-0 text-primary">
              <Fingerprint className="absolute right-2 top-0 size-20 opacity-30" strokeWidth={1} />
              <Hand className="absolute left-0 top-6 size-10 -rotate-12 opacity-40" strokeWidth={1.5} />
              <Lock className="absolute left-10 top-16 size-16" strokeWidth={1.3} />
              <div className="absolute bottom-0 right-4">
                <ShieldCheck className="size-24" strokeWidth={1.2} />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Helpline pill for phones: overlaps the card's bottom-left, like the mobile reference. */}
      <HelplineButton className="fixed bottom-4 left-4 z-30 lg:hidden" />
    </div>
  );
}
