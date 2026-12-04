import { AlertTriangle } from 'lucide-react';

export default function ErrorNotice({ message = 'Something went wrong. Please try again.' }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-clay-100 bg-clay-100/60 px-4 py-3 text-sm text-clay-600">
      <AlertTriangle size={18} />
      <span>{message}</span>
    </div>
  );
}
