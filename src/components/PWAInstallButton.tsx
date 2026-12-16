import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`flex items-center justify-center gap-2 rounded-xl bg-emerald-600 text-white font-medium transition-colors hover:bg-emerald-500 active:scale-[0.98] whitespace-nowrap shrink-0 min-h-[44px] ${
          compact ? 'px-3 py-2 text-xs' : 'w-full px-4 py-2.5 text-sm'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={`flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-[#1E2B45] text-slate-700 dark:text-slate-200 font-medium transition-colors hover:bg-slate-100 dark:hover:bg-[#17233D] whitespace-nowrap shrink-0 min-h-[44px] ${
            compact ? 'px-3 py-2 text-xs' : 'w-full px-4 py-2.5 text-sm'
          }`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>تثبيت على آيفون</span>
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-[#1E2B45] p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  تثبيت مِحور 90 على الشاشة الرئيسية
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="إغلاق"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#17233D]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>اضغط على زر المشاركة (Share) في شريط متصفح Safari بالأسفل.</li>
                <li>مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).</li>
                <li>اضغط «إضافة» ليعمل التطبيق كتطبيق مستقل بدون إنترنت.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-sm font-medium hover:opacity-95 transition-opacity"
              >
                فهمت
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Helpful fallback guide inside Settings so desktop/unsupported browsers can still learn how to install
  if (!compact) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-[#1E2B45] p-4 text-sm text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100 mb-1">
          <Smartphone className="w-4 h-4 text-emerald-500" />
          <span>التثبيت كتطبيق مستقل (PWA)</span>
        </div>
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          يمكنك تثبيت «مِحور 90» من قائمة المتصفح (تثبيت التطبيق / إضافة إلى الشاشة الرئيسية) ليعمل بسرعة كاملة وبدون إنترنت.
        </p>
      </div>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-16 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>وضع عدم الاتصال — جميع تغييراتك محفوظة محليًا</span>
    </div>
  );
};
