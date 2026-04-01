'use client';

import { useState } from 'react';
import { CodeOutput } from '@/components/CodeOutput';
import { toast } from '@/components/Toaster';
import { PresetManager } from '@/components/PresetManager';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const HARDENING_OPTIONS = [
  { key: 'disableRoot',   label: 'Disable Root Login',  icon: '🚷', desc: 'Lock root, PermitRootLogin no' },
  { key: 'sshKeyOnly',    label: 'SSH Key-Only Auth',   icon: '🔑', desc: 'Disable password authentication' },
  { key: 'setupFail2Ban', label: 'Configure Fail2Ban',  icon: '🚫', desc: 'Custom ban rules for SSH + NGINX' },
  { key: 'runAudit',      label: 'Run Security Audit',  icon: '📋', desc: 'Open ports, SUID files, logins' },
];

const DEFAULT_FORM = {
  sshPort: '22', banTime: '3600', maxRetry: '5', outputFormat: 'bash',
};
const DEFAULT_CHECKS = {
  disableRoot: true, sshKeyOnly: true, setupFail2Ban: true, runAudit: false,
};

export default function SecurityPage() {
  const [checks, setChecks] = useState<Record<string, boolean>>(DEFAULT_CHECKS);
  const [form, setForm] = useState<Record<string, string>>(DEFAULT_FORM);
  const [files, setFiles] = useState<{ filename: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const toggle = (k: string) => setChecks(p => ({ ...p, [k]: !p[k] }));
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const buildPayload = () => ({
    ...checks,
    ...form,
    sshPort: Number(form.sshPort),
    banTime: Number(form.banTime),
    maxRetry: Number(form.maxRetry),
  });

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/generate/security`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setFiles(Object.entries(data.files).map(([filename, content]) => ({ filename, content: content as string })));
      toast(`Security script${form.outputFormat === 'ansible' ? 's' : ''} generated!`, 'success');
    } catch (e: any) { toast(e.message, 'error'); }
    finally { setLoading(false); }
  };

  const handlePresetLoad = (config: Record<string, unknown>) => {
    const { disableRoot, sshKeyOnly, setupFail2Ban, runAudit, sshPort, banTime, maxRetry, outputFormat } = config as any;
    if (disableRoot !== undefined) setChecks({ disableRoot, sshKeyOnly, setupFail2Ban, runAudit });
    if (sshPort !== undefined) setForm({
      sshPort: String(sshPort),
      banTime: String(banTime ?? 3600),
      maxRetry: String(maxRetry ?? 5),
      outputFormat: outputFormat ?? 'bash',
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 animate-fade-in-up">
        <div className="flex items-center justify-between">
          <h1 className="section-title">
            <span className="w-10 h-10 rounded-xl bg-red-600/20 flex items-center justify-center text-xl">🔐</span>
            Security Hardening
          </h1>
          <PresetManager module="security" currentConfig={buildPayload()} onLoad={handlePresetLoad} />
        </div>
        <p className="section-desc">Generate production-safe hardening scripts with kernel tuning and audit.</p>
      </div>

      {/* Safety warning */}
      <div className="mb-6 p-4 rounded-xl border border-amber-700/50 bg-amber-950/20 flex items-start gap-3">
        <span className="text-xl">⚠️</span>
        <div>
          <p className="text-sm font-semibold text-amber-300">Safety Warning</p>
          <p className="text-xs text-amber-400/80 mt-1">
            Add your SSH public key before running. Test in a <strong>new terminal</strong> before closing your current session.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-2 space-y-5 animate-slide-in">
          {/* Hardening toggles */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Hardening Options</h3>
            <div className="space-y-2">
              {HARDENING_OPTIONS.map(opt => (
                <label key={opt.key} className={`checkbox-item ${checks[opt.key] ? 'border-red-700/60 bg-red-950/20' : ''}`}>
                  <input type="checkbox" checked={!!checks[opt.key]} onChange={() => toggle(opt.key)} />
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-lg">{opt.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-200">{opt.label}</p>
                      <p className="text-xs text-gray-500">{opt.desc}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* SSH / Fail2Ban settings */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-300">SSH Settings</h3>
            <div>
              <label className="label">SSH Port</label>
              <input className="input" type="number" value={form.sshPort} onChange={e => set('sshPort', e.target.value)} />
            </div>
            {checks.setupFail2Ban && (
              <>
                <div>
                  <label className="label">Ban Duration (seconds)</label>
                  <input className="input" type="number" value={form.banTime} onChange={e => set('banTime', e.target.value)} />
                </div>
                <div>
                  <label className="label">Max Retries Before Ban</label>
                  <input className="input" type="number" value={form.maxRetry} onChange={e => set('maxRetry', e.target.value)} />
                </div>
              </>
            )}
          </div>

          {/* Output format */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Output Format</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { val: 'bash',    label: '📜 Bash Script' },
                { val: 'ansible', label: '📋 Ansible Playbook' },
              ].map(opt => (
                <button key={opt.val} onClick={() => set('outputFormat', opt.val)}
                  className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition-all
                    ${form.outputFormat === opt.val
                      ? 'bg-red-600/30 border-red-500 text-red-300'
                      : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleGenerate} disabled={loading}
            className="btn-primary w-full py-3 justify-center text-base bg-red-600 hover:bg-red-500 shadow-red-900/30">
            {loading
              ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Generating...</>
              : '🔐 Generate Hardening Script'}
          </button>
        </div>

        <div className="xl:col-span-3">
          <h3 className="text-sm font-semibold text-gray-400 mb-3">Output</h3>
          <CodeOutput files={files} isLoading={loading} />
        </div>
      </div>
    </div>
  );
}
