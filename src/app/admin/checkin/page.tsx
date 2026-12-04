'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  getEventTeams, 
  checkinTeamAsync, 
  getVenueHeadcount, 
  syncFromSupabase,
  EventTeam,
  onStoreUpdate 
} from '@/lib/data-store';
import { 
  QrCode, 
  Camera, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  RefreshCw, 
  Search, 
  Users, 
  ArrowLeft,
  Volume2,
  Sparkles,
  Zap
} from 'lucide-react';

export default function GateCheckinPage() {
  const [headcount, setHeadcount] = React.useState({ totalRegistered: 0, checkedInCount: 0, pendingCount: 0, totalDelegates: 0 });
  const [recentCheckins, setRecentCheckins] = React.useState<EventTeam[]>([]);
  const [manualCode, setManualCode] = React.useState('');
  const [coordinatorName, setCoordinatorName] = React.useState('Gate 1 Coordinator (Main Concourse)');
  
  // Scanner state
  const [cameraActive, setCameraActive] = React.useState(false);
  const [scannerError, setScannerError] = React.useState<string | null>(null);
  const [scanResult, setScanResult] = React.useState<{
    success: boolean;
    alreadyCheckedIn?: boolean;
    team?: EventTeam;
    message: string;
    timestamp: string;
  } | null>(null);

  const html5QrCodeRef = React.useRef<any>(null);

  const refreshData = React.useCallback(() => {
    const counts = getVenueHeadcount();
    setHeadcount(counts);
    const teams = getEventTeams();
    const checked = teams.filter(t => t.checkedIn).sort((a, b) => 
      new Date(b.checkedInAt || 0).getTime() - new Date(a.checkedInAt || 0).getTime()
    );
    setRecentCheckins(checked.slice(0, 10));
  }, []);

  React.useEffect(() => {
    refreshData();
    syncFromSupabase(true);
    const unsub = onStoreUpdate(() => refreshData());
    return () => unsub();
  }, [refreshData]);

  // Audio tone helper
  const playFeedbackTone = (isSuccess: boolean) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (isSuccess) {
        osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
        osc.frequency.exponentialRampToValueAtTime(1760, audioCtx.currentTime + 0.15); // A6
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
      } else {
        osc.frequency.setValueAtTime(220, audioCtx.currentTime); // Low buzz
        osc.frequency.setValueAtTime(160, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.25);
      }
    } catch {}
  };

  const handleProcessScan = React.useCallback(async (token: string) => {
    if (!token) return;
    const res = await checkinTeamAsync(token, coordinatorName);
    const resultObj = {
      ...res,
      timestamp: new Date().toLocaleTimeString(),
    };
    setScanResult(resultObj);
    playFeedbackTone(res.success);
    refreshData();
  }, [coordinatorName, refreshData]);

  // Start Camera QR Scanner
  const startScanner = async () => {
    setScannerError(null);
    setCameraActive(true);

    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const scannerId = 'reader';

      if (html5QrCodeRef.current) {
        try {
          await html5QrCodeRef.current.stop();
        } catch {}
      }

      const html5QrCode = new Html5Qrcode(scannerId);
      html5QrCodeRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          handleProcessScan(decodedText);
          // Pause briefly to avoid immediate repeated scans
          try {
            html5QrCode.pause();
            setTimeout(() => {
              try {
                html5QrCode.resume();
              } catch {}
            }, 1800);
          } catch {}
        },
        () => {
          // ignore scan frame drops
        }
      );
    } catch (err: any) {
      setScannerError(err.message || 'Camera permission denied or camera not found on this device.');
      setCameraActive(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      } catch {}
      html5QrCodeRef.current = null;
    }
    setCameraActive(false);
  };

  React.useEffect(() => {
    return () => {
      if (html5QrCodeRef.current) {
        try {
          html5QrCodeRef.current.stop();
        } catch {}
      }
    };
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    handleProcessScan(manualCode);
    setManualCode('');
  };

  return (
    <div className="min-h-screen bg-[#F5F2E9] pb-16 text-[#15191A]">
      {/* Top Mobile-Optimized Bar */}
      <header className="sticky top-0 z-30 bg-[#102F35] text-white border-b border-white/15 shadow-xs">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Link 
              href="/admin" 
              className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10"
              title="Return to Admin"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Image
              unoptimized
                src="/images/brand/edc-logo-white.png"
              alt="EDC HITAM Official Logo"
              width={86}
              height={40}
              className="h-7 w-auto object-contain shrink-0"
            />
            <div className="border-l border-white/15 pl-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#65A88A] animate-pulse" />
                <h1 className="text-sm font-semibold font-heading tracking-tight">Gate Verification Console</h1>
              </div>
              <p className="text-[10px] font-mono text-[#F5F2E9]/75">HITAM Green Campus · Conclave Ops</p>
            </div>
          </div>
          <button 
            onClick={refreshData}
            className="p-1.5 text-xs text-white/80 hover:text-white hover:bg-white/10 rounded cursor-pointer"
            title="Refresh Headcount"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-4">
        {/* Headcount Telemetry Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-md p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            <span>Live Venue Headcount</span>
            <span className="font-mono text-[#437BC1] flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {headcount.totalDelegates} Verified Delegates
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xl font-bold font-mono text-emerald-600">
                {headcount.checkedInCount}
              </div>
              <div className="text-[10px] uppercase font-bold text-slate-500 mt-0.5">Checked In</div>
            </div>

            <div className="p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xl font-bold font-mono text-amber-600">
                {headcount.pendingCount}
              </div>
              <div className="text-[10px] uppercase font-bold text-slate-500 mt-0.5">Pending</div>
            </div>

            <div className="p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xl font-bold font-mono text-[#1D3461]">
                {headcount.totalRegistered}
              </div>
              <div className="text-[10px] uppercase font-bold text-slate-500 mt-0.5">Total Teams</div>
            </div>
          </div>
        </div>

        {/* Gate Officer Selection */}
        <div className="bg-white border border-[#E2E8F0] rounded-md p-3 text-xs">
          <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
            Gate Coordinator Duty
          </label>
          <select
            value={coordinatorName}
            onChange={(e) => setCoordinatorName(e.target.value)}
            className="w-full text-xs font-medium p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-slate-800 focus:outline-none focus:border-[#437BC1]"
          >
            <option value="Gate 1 Coordinator (Main Concourse)">Gate 1 Coordinator (Main Concourse)</option>
            <option value="Gate 2 Coordinator (Makerspace Wing)">Gate 2 Coordinator (Makerspace Wing)</option>
            <option value="Gate 3 Coordinator (Auditorium West)">Gate 3 Coordinator (Auditorium West)</option>
            <option value="Gate 4 Coordinator (VIP & Jury Entrance)">Gate 4 Coordinator (VIP & Jury Entrance)</option>
          </select>
        </div>

        {/* Camera Scanner Viewport */}
        <div className="bg-white border border-[#E2E8F0] rounded-md p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D3461]">
              <Camera className="h-4 w-4 text-[#437BC1]" />
              <span>Camera QR Scanner</span>
            </div>
            {!cameraActive ? (
              <button
                type="button"
                onClick={startScanner}
                className="px-3 py-1.5 text-xs font-bold text-white bg-[#1D3461] hover:bg-[#174581] rounded cursor-pointer inline-flex items-center gap-1"
              >
                <Zap className="h-3 w-3" />
                Activate Camera
              </button>
            ) : (
              <button
                type="button"
                onClick={stopScanner}
                className="px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded cursor-pointer"
              >
                Stop Camera
              </button>
            )}
          </div>

          {/* Scanner Viewport */}
          <div className="relative overflow-hidden rounded border border-dashed border-[#E2E8F0] bg-black/5 min-h-[220px] flex items-center justify-center">
            <div id="reader" className="w-full" />
            {!cameraActive && (
              <div className="text-center p-6 space-y-2">
                <QrCode className="h-10 w-10 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-500">
                  Tap <span className="font-semibold text-[#1D3461]">&quot;Activate Camera&quot;</span> to scan team digital entry passes in real time.
                </p>
                <div className="text-[10px] font-mono text-slate-400">
                  Supported: Mobile Chrome, Safari, Android Webview
                </div>
              </div>
            )}
          </div>

          {scannerError && (
            <div className="mt-2 p-2.5 bg-rose-50 border border-rose-200 rounded text-xs text-rose-800 flex items-start gap-1.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <div>
                <span className="font-bold">Camera Access:</span> {scannerError}
                <div className="text-[10px] text-rose-600 mt-0.5">
                  You can still verify teams instantaneously using the manual lookup box below.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Manual Lookup / Token Input */}
        <div className="bg-white border border-[#E2E8F0] rounded-md p-4">
          <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5 text-[#437BC1]" />
            <span>Instant Code / Roll Number Lookup</span>
          </div>
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. EDC-CF84, Roll No, or QR Token"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="flex-1 text-xs font-mono p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#437BC1]"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold text-white bg-[#437BC1] hover:bg-[#376996] rounded cursor-pointer shrink-0"
            >
              Verify Pass
            </button>
          </form>

          {/* Quick Test Shortcuts */}
          <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] font-mono text-slate-400 uppercase">1-Tap Test:</span>
            {['EDC-CF84', 'EDC-AI92', 'EDC-CT15', 'EDC-HM77'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleProcessScan(code)}
                className="text-[10px] font-mono font-semibold px-2 py-0.5 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded text-[#1D3461] cursor-pointer"
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        {/* Verification Result Banner */}
        {scanResult && (
          <div
            className={`p-4 rounded-md border shadow-xs animate-in fade-in zoom-in-95 duration-150 ${
              scanResult.success
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : scanResult.alreadyCheckedIn
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {scanResult.success ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : scanResult.alreadyCheckedIn ? (
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider">
                    {scanResult.success
                      ? 'GATE PASS VALIDATED · ADMIT TEAM'
                      : scanResult.alreadyCheckedIn
                      ? 'WARNING: DUPLICATE ENTRY'
                      : 'VERIFICATION FAILED'}
                  </h3>
                  <span className="text-[10px] font-mono text-slate-500">
                    {scanResult.timestamp}
                  </span>
                </div>
                <p className="text-xs font-medium mt-1 leading-snug">
                  {scanResult.message}
                </p>

                {scanResult.team && (
                  <div className="mt-2.5 p-2.5 bg-white/80 rounded border border-black/10 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#1D3461]">{scanResult.team.teamName}</span>
                      <span className="font-mono text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-bold">
                        {scanResult.team.inviteCode}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Track: <span className="font-semibold">{scanResult.team.track}</span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Lead: {scanResult.team.leadName} ({scanResult.team.leadRollNo})
                    </div>
                    <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-200">
                      Members: {scanResult.team.members.map(m => `${m.name} (${m.rollNo})`).join(', ')}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Live Gate Feed / Recent Check-ins */}
        <div className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden">
          <div className="p-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Recent Gate Check-ins ({recentCheckins.length})
            </h2>
            <span className="text-[10px] font-mono text-slate-400">Live Conclave Feed</span>
          </div>

          {recentCheckins.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 font-mono">
              No teams checked in yet. Ready for first entrant at Gate 1.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {recentCheckins.map((t) => (
                <div key={t.id} className="p-3 flex items-center justify-between text-xs hover:bg-[#F8FAFC]">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span className="font-bold text-[#1D3461]">{t.teamName}</span>
                      <span className="text-[10px] font-mono text-slate-400">({t.inviteCode})</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Lead: {t.leadName} · {t.members.length} Members · {t.track}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block text-[10px] font-mono font-semibold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                      ADMITTED
                    </span>
                    <div className="text-[9px] font-mono text-slate-400 mt-0.5">
                      {new Date(t.checkedInAt || 0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
