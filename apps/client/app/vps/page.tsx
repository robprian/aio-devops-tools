'use client';

import { useState } from 'react';
import { CodeOutput } from '@/components/CodeOutput';
import { toast } from '@/components/Toaster';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const PROVIDERS = [
  { val: 'digitalocean', label: 'DigitalOcean',  icon: '🌊' },
  { val: 'aws-ec2',      label: 'AWS EC2',        icon: '☁️' },
  { val: 'vultr',        label: 'Vultr',          icon: '⚡' },
  { val: 'linode',       label: 'Linode / Akamai',icon: '🟢' },
  { val: 'hetzner',      label: 'Hetzner',        icon: '🇩🇪' },
];

export default function VpsPage() {
  const [form, setForm] = useState({
    provider: 'digitalocean', hostname: 'my-vps',
    username: 'deploy', timezone: 'UTC', sshPublicKey: '',
  });
  const [files, setFiles] = useState<{ filename: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/generate/vps`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setFiles(Object.entries(data.files).map(([filename, content]) => ({ filename, content: content as string })));
      toast('VPS bootstrap script generated!', 'success');
    } catch (e: any) { toast(e.message, 'error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 animate-fade-in-up">
        <h1 className="section-title">
          <span className="w-10 h-10 rounded-xl bg-purple-600/20 flex items-center justify-center text-xl">☁️</span>
          VPS Quick Setup
        </h1>
        <p className="section-desc">Generate bootstrap scripts for fresh VPS instances — ready to paste into the console.</p>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-2 space-y-5 animate-slide-in">
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Cloud Provider</h3>
            <div className="space-y-2">
              {PROVIDERS.map(p => (
                <button key={p.val} onClick={() => set('provider', p.val)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all text-left
                    ${form.provider === p.val ? 'bg-purple-600/30 border-purple-500 text-purple-300' : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                  <span className="text-lg">{p.icon}</span> {p.label}
                </button>
              ))}
            </div>
          </div>
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-300">Server Configuration</h3>
            <div>
              <label className="label">Hostname</label>
              <input className="input" placeholder="my-vps" value={form.hostname} onChange={e => set('hostname', e.target.value)} />
            </div>
            <div>
              <label className="label">Primary Username</label>
              <input className="input" placeholder="deploy" value={form.username} onChange={e => set('username', e.target.value)} />
            </div>
            <div>
              <label className="label">Timezone</label>
              <select className="select" value={form.timezone} onChange={e => set('timezone', e.target.value)}>
                <option>UTC</option>
                <option>Asia/Jakarta</option>
                <option>Asia/Singapore</option>
                <option>America/New_York</option>
                <option>Europe/London</option>
                <option>Europe/Berlin</option>
              </select>
            </div>
            <div>
              <label className="label">SSH Public Key (optional)</label>
              <textarea className="input h-20 resize-none font-mono text-xs"
                placeholder="ssh-rsa AAAA..."
                value={form.sshPublicKey}
                onChange={e => set('sshPublicKey', e.target.value)} />
            </div>
          </div>
          <div className="card text-xs text-gray-500 space-y-1 bg-purple-950/20 border-purple-800/40">
            <p className="font-semibold text-purple-300">🚀 How to use:</p>
            <p>1. Create a fresh VPS instance</p>
            <p>2. SSH in as <code className="text-indigo-400">root</code></p>
            <p>3. Run: <code className="text-indigo-400">bash vps-bootstrap.sh</code></p>
            <p>4. SSH back in as <code className="text-indigo-400">{form.username}</code></p>
          </div>
          <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full py-3 justify-center text-base bg-purple-600 hover:bg-purple-500 shadow-purple-900/30">
            {loading ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Generating...</> : '☁️ Generate Bootstrap Script'}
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
