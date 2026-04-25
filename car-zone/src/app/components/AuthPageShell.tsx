import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface AuthPageShellProps {
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkLabel: string;
  footerLinkTo: string;
  children: ReactNode;
}

const authImageUrl =
  "https://images.unsplash.com/photo-1549924231-f129b911e442?auto=format&fit=crop&q=80&w=1400";

export function AuthPageShell({
  title,
  subtitle,
  footerText,
  footerLinkLabel,
  footerLinkTo,
  children,
}: AuthPageShellProps) {
  return (
    <main className="min-h-[calc(100vh-73px)] bg-gray-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:min-h-[calc(100vh-73px)] lg:grid-cols-[minmax(0,1fr)_440px] lg:items-center">
        <section className="relative hidden min-h-[560px] overflow-hidden rounded-lg bg-black lg:block">
          <img
            src={authImageUrl}
            alt="Luxury car dashboard"
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative flex min-h-[560px] flex-col justify-end p-10 text-white">
            <p className="text-sm uppercase tracking-[0.18em] text-gray-200">
              Car Zone Account
            </p>
            <h2 className="mt-4 max-w-xl text-4xl text-white">
              Keep your searches, saved cars, and showroom requests in one
              place.
            </h2>
            <div className="mt-8 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
                <span className="block text-2xl text-white">24h</span>
                <span className="text-gray-200">Inquiry follow-up</span>
              </div>
              <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
                <span className="block text-2xl text-white">4</span>
                <span className="text-gray-200">Compare slots</span>
              </div>
              <div className="rounded-lg bg-white/10 p-4 backdrop-blur">
                <span className="block text-2xl text-white">1</span>
                <span className="text-gray-200">Saved garage</span>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[440px]">
          <div className="rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
            <div className="mb-8">
              <h1 className="text-4xl text-black">{title}</h1>
              <p className="mt-2 text-gray-600">{subtitle}</p>
            </div>

            {children}

            <p className="mt-6 text-center text-sm text-gray-600">
              {footerText}{" "}
              <Link
                to={footerLinkTo}
                className="text-black underline-offset-4 transition-colors hover:text-gray-700 hover:underline"
              >
                {footerLinkLabel}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
