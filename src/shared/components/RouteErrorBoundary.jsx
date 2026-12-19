import React from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

const RELOAD_GUARD_KEY = 'doae_chunk_reload_ts';
const RELOAD_COOLDOWN_MS = 15000;

export function isChunkLoadError(err) {
  const msg = String(err?.message || err || '');
  return (
    err?.name === 'ChunkLoadError' ||
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('Loading chunk')
  );
}

export function triggerSafeChunkReload() {
  if (typeof window === 'undefined') return false;
  try {
    const lastTs = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
    const now = Date.now();
    if (now - lastTs > RELOAD_COOLDOWN_MS) {
      sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
      window.location.reload();
      return true;
    }
  } catch {}
  return false;
}

export async function retryDynamicImport(importer) {
  try {
    return await importer();
  } catch (firstErr) {
    await new Promise(resolve => setTimeout(resolve, 300));
    try {
      return await importer();
    } catch (secondErr) {
      if (isChunkLoadError(secondErr)) {
        triggerSafeChunkReload();
      }
      throw secondErr;
    }
  }
}

export default class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, isChunkErr: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, isChunkErr: isChunkLoadError(error) };
  }

  componentDidCatch(error) {
    this.props.onError?.(error);
    if (isChunkLoadError(error)) {
      triggerSafeChunkReload();
    }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, isChunkErr: false });
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-6 text-slate-800">
        <div role="alert" aria-live="assertive" className="max-w-md w-full rounded-3xl bg-white border border-slate-200/80 shadow-xl p-7 text-center space-y-4">
          <div className="flex justify-center">
            <AlertTriangle className="w-10 h-10 text-amber-500" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-bold text-lg text-slate-900">
              {this.state.isChunkErr ? 'ระบบมีการอัปเดตเวอร์ชันใหม่' : 'ไม่สามารถแสดงผลหน้านี้ได้ชั่วคราว'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {this.state.isChunkErr
                ? 'กรุณารีเฟรชหน้าเว็บเพื่อโหลดไฟล์เวอร์ชันล่าสุดให้สมบูรณ์'
                : 'เกิดข้อผิดพลาดระหว่างโหลดข้อมูล กรุณาลองรีเฟรชหน้านี้หรือกลับไปยังหน้าหลัก'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              <span>รีเฟรชหน้าเว็บ</span>
            </button>
            {this.props.onBackHome && (
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, isChunkErr: false });
                  this.props.onBackHome();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition cursor-pointer"
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>กลับหน้าหลัก</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
}
