'use client';

import { useState } from 'react';
import { CodeOutput } from '@/components/CodeOutput';
import { toast } from '@/components/Toaster';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const CHECKLIST = [
  { key: 'installDocker',  label: 'Install Docker',              icon: '🐳', desc: 'CE + compose plugin' },
  { key: 'installNginx',   label: 'Install NGINX',               icon: '🌐', desc: 'Latest stable' },
  { key: 'setupFirewall',  label: 'Setup Firewall (UFW)',         icon: '🔥', desc: 'Allow SSH, 80, 443' },
  { key: 'setupFail2Ban',  label: 'Setup Fail2Ban',              icon: '🚫', desc: 'SSH brute-force protection' },
  { key: 'setupSSL',       label: 'Setup SSL (Let\'s Encrypt)',  icon: '🔒', desc: 'Certbot + auto-renew' },
  { key: 'setupUser',      label: 'Create User + SSH Hardening', icon: '👤', desc: 'Non-root deploy user' },
];

export default function ServerSetupPage() {
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState({ newUsername: 'deploy', sshPort: '22', outputFormat: 'bash', ansibleHosts: 'webservers' });
  const [files, setFiles] = useState<{ filename: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const toggle = (key: string) => setChecks(p => ({ ...p, [key]: !p[key] }));
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));
  const anySelected = Object.values(checks).some(Boolean);

  const handleGenerate = async () => {
    if (!anySelected) { toast('Select at least one task', 'error'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/generate/server-setup`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...checks, ...form, sshPort: Number(form.sshPort) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setFiles(Object.entries(data.files).map(([filename, content]) => ({ filename, content: content as string })));
      toast('Server setup script generated!', 'success');
    } catch (e: any) { toast(e.message, 'error'); }
     finally { setLoading(false); }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 animate-fade-in-up">
        <h1 className="section-title">
          <span className="w-10 h-10 rounded-xl bg-cyan-600/20 flex items-center justify-center text-xl">⚙️</span>
          Server Setup
        </h1>
        <p className="section-desc">One-click server provisioning — select tasks and generate your setup script.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-2 space-y-5 animate-slide-in">
          {/* Task checklist */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-300">Select Tasks</h3>
              <span className="badge-indigo">{Object.values(checks).filter(Boolean).length} selected</span>
            </div>
            <div className="space-y-2">
              {CHECKLIST.map(item => (
                <label key={item.key} className={`checkbox-item ${checks[item.key] ? 'border-cyan-700/60 bg-cyan-950/20' : ''}`}>
                  <input type="checkbox" checked={!!checks[item.key]} onChange={() => toggle(item.key)} />
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-lg">{item.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-200">{item.label}</p>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-300">Options</h3>
            {checks['setupUser'] && (
              <div>
                <label className="label">New Username</label>
                <input className="input" value={form.newUsername} onChange={e => set('newUsername', e.target.value)} />
              </div>
            )}
            <div>
              <label className="label">SSH Port</label>
              <input className="input" type="number" value={form.sshPort} onChange={e => set('sshPort', e.target.value)} />
            </div>
          </div>

          {/* Output format */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Output Format</h3>
            <div className="grid grid-cols-2 gap-2">
              {[{ val: 'bash', label: '📜 Bash Script' }, { val: 'ansible', label: '📋 Ansible' }].map(opt => (
                <button key={opt.val} onClick={() => set('outputFormat', opt.val)}
                  className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition-all
                    ${form.outputFormat === opt.val
                      ? 'bg-cyan-600/30 border-cyan-500 text-cyan-300'
                      : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleGenerate} disabled={loading || !anySelected} className="btn-primary w-full py-3 justify-center text-base bg-cyan-600 hover:bg-cyan-500 shadow-cyan-900/30">
            {loading
              ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Generating...</>
              : '⚙️ Generate Setup Script'
            }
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
