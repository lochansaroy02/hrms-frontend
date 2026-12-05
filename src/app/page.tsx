"use client";

import LoginForm from "@/components/LoginForm";
import { ThemeToggle } from "@/components/ThemeToggle";
import { KeyRound, ShieldCheck } from "lucide-react";

/**
 * Round app emblem. The image fills the emblem exactly: its width and height
 * come from the className passed in (e.g. size-16). Replace public/emblem.svg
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

export default function LoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Backdrop: blue left half, plain right half with a large blue circle at the edge. */}
      <div className="absolute inset-y-0 left-0 w-full bg-primary lg:w-1/2" aria-hidden />
      <div
        className="absolute -right-56 top-1/2 hidden size-[28rem] -translate-y-1/2 rounded-full bg-primary min-[1200px]:block"
        aria-hidden
      />

      <div className="absolute right-4 top-4 z-20 rounded-full bg-background/90 shadow-sm">
        <ThemeToggle />
      </div>

      <div className="relative z-10 grid min-h-screen grid-cols-1 content-start lg:content-stretch lg:grid-cols-[1fr_minmax(0,26rem)_1fr]">
        {/* Left: brand and welcome */}
        <section className="flex flex-col px-6 pt-6 text-primary-foreground lg:px-8">
          <div className="flex items-center gap-3">
            <Emblem className="size-16" />
            <p className="text-base font-semibold leading-tight">
              Human
              <br />
              Resource
              <br />
              Management
              <br />
              System
            </p>
          </div>
          <div className="mt-10 lg:mt-24">
            <h2 className="text-2xl font-medium lg:text-3xl">Welcome to HRMS Application</h2>
            <p className="mt-2 text-base text-primary-foreground/90">for Railway employees</p>
          </div>
        </section>

        {/* Centre: login card */}
        <section className="flex justify-center px-4 py-8 lg:items-start lg:py-3">
          <div className="w-full max-w-md rounded-xl bg-card p-6 shadow-2xl shadow-primary/30 ring-1 ring-border sm:p-9">
            <LoginForm />
          </div>
        </section>

        {/* Right: emblem and security note */}
        <section className="relative hidden flex-col items-start px-10 pt-4 lg:flex">
          <Emblem className="size-48 shadow-xl" />
          <div className="mt-8 flex items-end gap-4">
            <p className="text-xl font-bold uppercase leading-snug tracking-wide text-primary">
              Keep your
              <br />
              password
              <br />
              private
            </p>
            <div className="relative text-primary">
              <ShieldCheck className="size-14" strokeWidth={1.5} />
              <KeyRound className="absolute -bottom-2 -right-3 size-7 rounded-full bg-background p-1" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
