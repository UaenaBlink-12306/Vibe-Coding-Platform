import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rounded-[3rem] bg-white p-10 text-center shadow-sm ring-1 ring-black/5">
      <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Not found</p>
      <h1 className="mt-3 text-4xl font-black text-slate-950">This page does not exist.</h1>
      <Link href="/" className="mt-6 inline-flex rounded-full bg-slate-950 px-5 py-3 font-semibold text-white">
        Back to gallery
      </Link>
    </div>
  );
}
