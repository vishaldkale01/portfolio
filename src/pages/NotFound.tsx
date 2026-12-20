import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center">
      <p className="mb-2 text-sm font-semibold text-gray-600 dark:text-gray-300">404</p>
      <h1 ref={heading} tabIndex={-1} className="mb-4 text-4xl font-bold text-gray-900 dark:text-gray-100">
        Page not found
      </h1>
      <p className="mb-8 text-gray-600 dark:text-gray-300">This page does not exist or has moved.</p>
      <Link to="/" className="button-primary inline-flex">Return home</Link>
    </section>
  );
}
