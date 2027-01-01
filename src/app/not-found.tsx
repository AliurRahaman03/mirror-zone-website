import { ButtonLink } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-medium tracking-[0.2em] text-mz-bronze uppercase">
        404 · Mirror Emirates
      </p>
      <h1 className="mt-4 font-display text-4xl font-medium text-mz-navy sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-mz-charcoal/80">
        The page you are looking for is unavailable. Explore our mirror collections
        or return to the homepage.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" variant="primary" size="md">
          Back to Home
        </ButtonLink>
        <ButtonLink href="/collections" variant="secondary" size="md">
          Explore Collections
        </ButtonLink>
      </div>
    </section>
  );
}
