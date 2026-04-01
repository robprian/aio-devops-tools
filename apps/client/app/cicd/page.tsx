'use client';

import { useState } from 'react';
import { CodeOutput } from '@/components/CodeOutput';
import { toast } from '@/components/Toaster';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function CicdPage() {
  const [form, setForm] = useState({
    appType: 'node', deployMethod: 'ssh', branch: 'main',
    serverHost: '', appDir: '/var/www/app', appName: 'my-app',
    deployUser: 'deploy', enableTests: true, enableRollback: false,
    hasBuildStep: false, isMainBranch: true,
    registry: 'ghcr.io', imageName: 'myorg/myapp',
  });
  const [files, setFiles] = useState<{ filename: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string | boolean) => setForm(p => ({ ...p, [k]: v }));

  const handleGenerate = async () => {
    if (!form.serverHost) { toast('Server host is required', 'error'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/generate/cicd`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setFiles(Object.entries(data.files).map(([filename, content]) => ({ filename, content: content as string })));
      toast('CI/CD workflow generated!', 'success');
    } catch (e: any) { toast(e.message, 'error'); }
    finally { setLoading(false); }
  };

  const Toggle = ({ label, field, desc }: { label: string; field: string; desc: string }) => (
    <label className={`checkbox-item ${(form as any)[field] ? 'border-emerald-700/60 bg-emerald-950/20' : ''}`}>
      <input type="checkbox" checked={!!(form as any)[field]} onChange={e => set(field, e.target.checked)} />
      <div>
        <p className="text-sm font-medium text-gray-200">{label}</p>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </label>
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 animate-fade-in-up">
        <h1 className="section-title">
          <span className="w-10 h-10 rounded-xl bg-emerald-600/20 flex items-center justify-center text-xl">🔄</span>
          CI/CD Pipeline Generator
        </h1>
        <p className="section-desc">Generate GitHub Actions workflows for automated deployments.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-2 space-y-5 animate-slide-in">
          {/* App + deploy type */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-300">Setup</h3>
            <div>
              <label className="label">App Type</label>
              <div className="grid grid-cols-3 gap-2">
                {['node', 'python', 'php'].map(t => (
                  <button key={t} onClick={() => set('appType', t)}
                    className={`py-2 rounded-lg border text-xs font-medium transition-all
                      ${form.appType === t ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300' : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                    {t === 'node' ? '⚡ Node' : t === 'python' ? '🐍 Python' : '🐘 PHP'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Deploy Method</label>
              <div className="grid grid-cols-2 gap-2">
                {[{ val: 'ssh', label: '🔑 SSH Deploy' }, { val: 'docker', label: '🐳 Docker Push' }].map(opt => (
                  <button key={opt.val} onClick={() => set('deployMethod', opt.val)}
                    className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition-all
                      ${form.deployMethod === opt.val ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300' : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Target */}
          <div className="card space-y-3">
            <h3 className="text-sm font-semibold text-gray-300">Target</h3>
            <div><label className="label">Server Host / IP</label>
              <input className="input" placeholder="192.168.1.100 or prod.example.com" value={form.serverHost} onChange={e => set('serverHost', e.target.value)} /></div>
            <div><label className="label">App Name</label>
              <input className="input" placeholder="my-app" value={form.appName} onChange={e => set('appName', e.target.value)} /></div>
            <div><label className="label">Branch</label>
              <input className="input" placeholder="main" value={form.branch} onChange={e => set('branch', e.target.value)} /></div>
            <div><label className="label">App Directory</label>
              <input className="input" placeholder="/var/www/app" value={form.appDir} onChange={e => set('appDir', e.target.value)} /></div>
            {form.deployMethod === 'docker' && (
              <>
                <div><label className="label">Container Registry</label>
                  <input className="input" placeholder="ghcr.io" value={form.registry} onChange={e => set('registry', e.target.value)} /></div>
                <div><label className="label">Image Name</label>
                  <input className="input" placeholder="myorg/myapp" value={form.imageName} onChange={e => set('imageName', e.target.value)} /></div>
              </>
            )}
          </div>

          {/* Options */}
          <div className="card space-y-2">
            <h3 className="text-sm font-semibold text-gray-300 mb-1">Options</h3>
            <Toggle label="Run tests before deploy" field="enableTests" desc="Add test job as dependency" />
            <Toggle label="Enable rollback on failure" field="enableRollback" desc="Auto-rollback to previous commit" />
            <Toggle label="Has build step" field="hasBuildStep" desc="npm run build / equivalent" />
          </div>

          <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full py-3 justify-center text-base bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30">
            {loading ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Generating...</> : '🔄 Generate Workflow'}
          </button>
        </div>

        <div className="xl:col-span-3">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-400">Output</h3>
            {files.length > 0 && (
              <div className="text-xs text-gray-600">
                Place this file at <code className="text-indigo-400">.github/workflows/</code>
              </div>
            )}
          </div>
          <CodeOutput files={files} isLoading={loading} />
        </div>
      </div>
    </div>
  );
}
