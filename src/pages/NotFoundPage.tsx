import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto px-6 py-28 text-center">
      <SearchX size={40} className="mx-auto text-violet-300" />
      <h1 className="text-4xl font-extrabold font-display text-white mt-5">Case not found</h1>
      <p className="text-slate-400 mt-3">
        Even the best detectives hit a dead end sometimes. This page does not exist.
      </p>
      <Link to="/" className="btn btn-primary mt-7">Back to headquarters</Link>
    </div>
  );
}
