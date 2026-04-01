'use client';

import { useState } from 'react';
import { CodeOutput } from '@/components/CodeOutput';
import { toast } from '@/components/Toaster';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const SUGGESTIONS: Record<string, string> = {
  node:   '💡 Tip: Use PM2 cluster mode for multi-core utilization. Set NODE_CLUSTER_WORKERS=max.',
  python: '💡 Tip: Use Gunicorn with multiple workers: gunicorn -w 4 -b 0.0.0.0:PORT app:app',
  php:    '💡 Tip: Enable OPcache in php.ini for up to 3x performance improvement.',
};

export default function DeployPage() {
  const [form, setForm] = useState({
    appType: 'node',
    domain: '',
    port: '3000',
    repoUrl: '',
    appUser: 'deploy',
    outputFormat: 'bash',
    ansibleHosts: 'webservers',
  });
  const [files, setFiles] = useState<{ filename: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleGenerate = async () => {
    if (!form.domain) { toast('Domain is required', 'error'); return; }
    if (!form.repoUrl) { toast('Repository URL is required', 'error'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/generate/deploy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, port: Number(form.port) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      const fileList = Object.entries(data.files).map(([filename, content]) => ({
        filename, content: content as string,
      }));
      setFiles(fileList);
      toast(`Generated ${fileList.length} file(s) successfully!`, 'success');
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in-up">
        <h1 className="section-title">
          <span className="w-10 h-10 rounded-xl bg-indigo-600/20 flex items-center justify-center text-xl">🚀</span>
          Auto Deploy Generator
        </h1>
        <p className="section-desc">Generate deploy scripts, NGINX configs, PM2 setup and Systemd services.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Form panel */}
        <div className="xl:col-span-2 space-y-5 animate-slide-in">
          {/* App type */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">Application Type</h3>
            <div className="grid grid-cols-3 gap-2">
              {['node', 'python', 'php'].map(type => (
                <button
                  key={type}
                  onClick={() => set('appType', type)}
                  className={`
                    py-3 px-2 rounded-lg border text-sm font-medium transition-all
                    ${form.appType === type
                      ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300'
                      : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'}
                  `}
                >
                  {type === 'node' ? '⚡ Node.js' : type === 'python' ? '🐍 Python' : '🐘 PHP'}
                </button>
              ))}
            </div>

            {/* AI suggestion */}
            <div className="mt-4 p-3 rounded-lg bg-amber-950/30 border border-amber-800/40 text-xs text-amber-300">
              {SUGGESTIONS[form.appType]}
            </div>
          </div>

          {/* Configuration */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-300 mb-2">Configuration</h3>
            <div>
              <label className="label">Domain Name</label>
              <input className="input" placeholder="example.com" value={form.domain}
                onChange={e => set('domain', e.target.value)} />
            </div>
            <div>
              <label className="label">App Port</label>
              <input className="input" type="number" placeholder="3000" value={form.port}
                onChange={e => set('port', e.target.value)} />
            </div>
            <div>
              <label className="label">Git Repository URL</label>
              <input className="input" placeholder="https://github.com/user/repo.git" value={form.repoUrl}
                onChange={e => set('repoUrl', e.target.value)} />
            </div>
            <div>
              <label className="label">System User</label>
              <input className="input" placeholder="deploy" value={form.appUser}
                onChange={e => set('appUser', e.target.value)} />
            </div>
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
                  className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition-all text-left
                    ${form.outputFormat === opt.val
                      ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300'
                      : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {form.outputFormat === 'ansible' && (
              <div className="mt-3">
                <label className="label">Ansible Hosts Group</label>
                <input className="input" placeholder="webservers" value={form.ansibleHosts}
                  onChange={e => set('ansibleHosts', e.target.value)} />
              </div>
            )}
          </div>

          <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full py-3 justify-center text-base">
            {loading
              ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Generating...</>
              : '⚡ Generate Scripts'
            }
          </button>
        </div>

        {/* Output panel */}
        <div className="xl:col-span-3">
          <h3 className="text-sm font-semibold text-gray-400 mb-3">Output</h3>
          <CodeOutput files={files} isLoading={loading} />
        </div>
      </div>
    </div>
  );
}
