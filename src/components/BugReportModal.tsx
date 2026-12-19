import React, { useEffect, useState } from 'react';
import { Bug, CheckCircle2, Clock, Send, ShieldAlert, X } from 'lucide-react';
import { BugReportItem, createBugReport, subscribeBugReports, updateBugReportStatus } from '../firebase';

interface BugReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  myUid?: string;
  myUsername?: string;
  isAdmin: boolean;
}

export const BugReportModal: React.FC<BugReportModalProps> = ({
  isOpen,
  onClose,
  myUid,
  myUsername,
  isAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<'submit' | 'list'>('submit');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [reports, setReports] = useState<BugReportItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    const unsub = subscribeBugReports(setReports);
    return () => unsub();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || busy || !myUid) return;
    setBusy(true);
    setNotice(null);
    try {
      await createBugReport({
        uid: myUid,
        username: myUsername || 'PixelHero',
        message: message.trim(),
      });
      setMessage('');
      setNotice({ kind: 'ok', text: 'Bug report sent to admin successfully!' });
      setActiveTab('list');
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to send bug report.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateStatus = async (reportId: string, status: 'waiting' | 'in_progress' | 'fixed') => {
    if (!isAdmin) return;
    try {
      await updateBugReportStatus(reportId, status);
    } catch (err) {
      console.error('Failed to update bug status:', err);
    }
  };

  const myReports = isAdmin ? reports : reports.filter((r) => r.uid === myUid);
  const pendingCount = reports.filter((r) => r.status === 'waiting').length;

  return (
    <div
      className="fixed left-0 top-0 bottom-0 right-[300px] z-50 flex items-center justify-center bg-black/80 p-4"
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-2xl max-h-[88vh] bg-[#101420] border border-amber-500/60 shadow-2xl flex flex-col overflow-hidden text-slate-100 select-none">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#151a28] border-b border-amber-500/40">
          <div className="flex items-center gap-2.5">
            <Bug className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold tracking-wide text-amber-200">
                {isAdmin ? 'ADMIN BUG REPORT MANAGER' : 'REALM BUG REPORT CENTER'}
              </h2>
              <p className="text-[10px] font-mono text-slate-400">
                {isAdmin ? 'Review and update bug statuses' : 'Send bug reports and track their resolution status'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white bg-[#1b2133] border border-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 bg-[#0c0f18] border-b border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('submit')}
            className={`py-2.5 flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'submit'
                ? 'border-amber-400 text-amber-300 bg-[#141928]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Submit Bug
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`py-2.5 flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'list'
                ? 'border-amber-400 text-amber-300 bg-[#141928]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {isAdmin ? `Reports (${reports.length})` : `My Reports (${myReports.length})`}
            {isAdmin && pendingCount > 0 && (
              <span className="px-1.5 py-0.2 bg-amber-500 text-slate-950 text-[10px] font-bold">
                {pendingCount}
              </span>
            )}
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4 bg-[#0a0d14] flex-1">
          {notice && (
            <div
              className={`p-2.5 border text-xs font-mono ${
                notice.kind === 'ok'
                  ? 'bg-emerald-950/80 border-emerald-500/70 text-emerald-200'
                  : 'bg-red-950/80 border-red-500/70 text-red-200'
              }`}
            >
              {notice.text}
            </div>
          )}

          {activeTab === 'submit' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-mono font-semibold text-slate-300">Your Username</label>
                <input
                  type="text"
                  readOnly
                  value={myUsername || 'PixelHero'}
                  className="w-full px-3 py-2 bg-[#141926] border border-slate-700 text-slate-300 text-xs font-mono outline-none cursor-not-allowed"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-semibold text-slate-300">Bug Description / Message</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe what happened, where it occurred, or what needs fixing..."
                  className="w-full px-3 py-2 bg-[#141926] border border-slate-700 focus:border-amber-400 text-slate-100 text-xs font-mono outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={busy || !message.trim()}
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold font-mono border border-amber-400/60 transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Submit Bug Report to Admin</span>
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              {myReports.length === 0 ? (
                <div className="text-center py-12 text-slate-500 font-mono text-xs">
                  {isAdmin ? 'No bug reports submitted yet.' : "You haven't submitted any bug reports yet."}
                </div>
              ) : (
                myReports.map((report, idx) => {
                  const displayIndex = reports.length - idx;
                  const statusLabel =
                    report.status === 'fixed'
                      ? 'Bug Fixed'
                      : report.status === 'in_progress'
                      ? 'Fix in Progress'
                      : 'Waiting to be Seen';
                  const statusCls =
                    report.status === 'fixed'
                      ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-200'
                      : report.status === 'in_progress'
                      ? 'bg-amber-950/80 border-amber-500/60 text-amber-200'
                      : 'bg-slate-800/80 border-slate-700 text-slate-300';

                  return (
                    <div
                      key={report.id}
                      className="bg-[#121622] border border-slate-800 p-3.5 space-y-2 text-xs font-mono"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-amber-300">#{displayIndex}</span>
                          <span className="text-slate-400">by {report.username}</span>
                          <span className="text-[10px] text-slate-500">
                            {new Date(report.createdAtMs || Date.now()).toLocaleDateString()}
                          </span>
                        </div>
                        <span className={`px-2 py-0.5 text-[10px] font-bold border ${statusCls}`}>
                          {statusLabel}
                        </span>
                      </div>

                      <p className="text-slate-200 text-xs font-sans whitespace-pre-wrap bg-[#0c0f18] p-2.5 border border-slate-800/80">
                        {report.message}
                      </p>

                      {isAdmin && (
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                          <span className="text-[10px] text-slate-400 mr-auto">Admin Controls:</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(report.id, 'waiting')}
                            className={`px-2 py-1 text-[10px] font-bold border cursor-pointer ${
                              report.status === 'waiting'
                                ? 'bg-slate-700 border-slate-500 text-white'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                            }`}
                          >
                            Waiting
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(report.id, 'in_progress')}
                            className={`px-2 py-1 text-[10px] font-bold border cursor-pointer ${
                              report.status === 'in_progress'
                                ? 'bg-amber-700 border-amber-500 text-white'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                            }`}
                          >
                            In Progress
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(report.id, 'fixed')}
                            className={`px-2 py-1 text-[10px] font-bold border cursor-pointer ${
                              report.status === 'fixed'
                                ? 'bg-emerald-700 border-emerald-500 text-white'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                            }`}
                          >
                            Mark Fixed
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
