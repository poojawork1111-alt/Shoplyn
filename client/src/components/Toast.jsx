import { Toaster } from 'react-hot-toast';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        duration: 3000,
        style: {
          background: '#171717',
          color: '#FFFFFF',
          borderRadius: '12px',
          padding: '12px 16px',
          fontSize: '14px',
          fontWeight: 500,
          border: '1px solid #303030',
        },
        success: {
          icon: <CheckCircle2 size={18} className="text-[#F45B18] shrink-0" />,
        },
        error: {
          icon: <AlertCircle size={18} className="text-[#FCE8DC] shrink-0" />,
        },
      }}
    />
  );
}
