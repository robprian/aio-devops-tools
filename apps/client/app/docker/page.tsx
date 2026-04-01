'use client';

import { useState } from 'react';
import { CodeOutput } from '@/components/CodeOutput';
import { toast } from '@/components/Toaster';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const SERVICES = [
  { key: 'useNginx',     label: 'NGINX',      icon: '🌐', desc: 'Reverse proxy' },
  { key: 'usePostgres',  label: 'PostgreSQL',  icon: '🐘', desc: 'Primary database' },
  { key: 'useRedis',     label: 'Redis',       icon: '🔴', desc: 'Cache / queue' },
  { key: 'usePrometheus',label: 'Monitoring',  icon: '📊', desc: 'Prometheus + Grafana' },
];

export default function DockerPage() {
  const [form, setForm] = useState({
    appType: 'node', appName: 'my-app', port: '3000',
    nodeVersion: '20', pythonVersion: '3.11', phpVersion: '8.2',
    entrypoint: 'server.js', hasBuildStep: false,
    useNginx: false, usePostgres: false, useRedis: false, usePrometheus: false,
    postgresVersion: '16', redisVersion: '7',
    dbName: 'appdb', dbUser: 'appuser', dbPassword: 'changeme',
    redisPassword: 'changeme', grafanaPort: '3001', grafanaPassword: 'admin',
    outputType: 'both',
  });
  const [files, setFiles] = useState<{ filename: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string | boolean) => setForm(p => ({ ...p, [k]: v }));
  const toggle = (k: string) => setForm(p => ({ ...p, [k]: !(p as any)[k] }));

  const handleGenerate = async () => {
    if (!form.appName) { toast('App name is required', 'error'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/generate/docker`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, port: Number(form.port), grafanaPort: Number(form.grafanaPort) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setFiles(Object.entries(data.files).map(([filename, content]) => ({ filename, content: content as string })));
      toast('Docker files generated!', 'success');
    } catch (e: any) { toast(e.message, 'error'); }
    finally { setLoading(false); }
  };

  const versionKey = form.appType === 'node' ? 'nodeVersion' : form.appType === 'python' ? 'pythonVersion' : 'phpVersion';
  const versionPlaceholder = form.appType === 'node' ? '20' : form.appType === 'python' ? '3.11' : '8.2';

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 animate-fade-in-up">
        <h1 className="section-title">
          <span className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center text-xl">🐳</span>
          Docker Generator
        </h1>
        <p className="section-desc">Generate production Dockerfiles and multi-service docker-compose configurations.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-2 space-y-5 animate-slide-in">
          {/* App config */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-300">Application</h3>
            <div>
              <label className="label">App Type</label>
              <div className="grid grid-cols-3 gap-2">
                {['node', 'python', 'php'].map(t => (
                  <button key={t} onClick={() => set('appType', t)}
                    className={`py-2 rounded-lg border text-xs font-medium transition-all
                      ${form.appType === t ? 'bg-blue-600/30 border-blue-500 text-blue-300' : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                    {t === 'node' ? '⚡ Node' : t === 'python' ? '🐍 Python' : '🐘 PHP'}
                  </button>
                ))}
              </div>
            </div>
            <div><label className="label">App Name</label>
              <input className="input" value={form.appName} onChange={e => set('appName', e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Port</label>
                <input className="input" type="number" value={form.port} onChange={e => set('port', e.target.value)} /></div>
              <div><label className="label">Runtime Version</label>
                <input className="input" placeholder={versionPlaceholder} value={(form as any)[versionKey]}
                  onChange={e => set(versionKey, e.target.value)} /></div>
            </div>
            <div><label className="label">Entrypoint</label>
              <input className="input" placeholder={form.appType === 'python' ? 'gunicorn app:app' : 'server.js'}
                value={form.entrypoint} onChange={e => set('entrypoint', e.target.value)} /></div>
            <label className={`checkbox-item ${form.hasBuildStep ? 'border-blue-700/60 bg-blue-950/20' : ''}`}>
              <input type="checkbox" checked={form.hasBuildStep} onChange={e => set('hasBuildStep', e.target.checked)} />
              <div><p className="text-sm font-medium text-gray-200">Has build step</p>
                <p className="text-xs text-gray-500">npm run build / equivalent</p></div>
            </label>
          </div>

          {/* Services */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Add Services</h3>
            <div className="space-y-2">
              {SERVICES.map(s => (
                <label key={s.key} className={`checkbox-item ${(form as any)[s.key] ? 'border-blue-700/60 bg-blue-950/20' : ''}`}>
                  <input type="checkbox" checked={!!(form as any)[s.key]} onChange={() => toggle(s.key)} />
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{s.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-200">{s.label}</p>
                      <p className="text-xs text-gray-500">{s.desc}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {/* Postgres creds */}
            {form.usePostgres && (
              <div className="mt-4 space-y-2 pt-3 border-t border-gray-800">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">PostgreSQL Config</p>
                <div className="grid grid-cols-2 gap-2">
                  <div><label className="label">DB Name</label><input className="input" value={form.dbName} onChange={e => set('dbName', e.target.value)} /></div>
                  <div><label className="label">DB User</label><input className="input" value={form.dbUser} onChange={e => set('dbUser', e.target.value)} /></div>
                </div>
                <div><label className="label">DB Password</label><input className="input" type="password" value={form.dbPassword} onChange={e => set('dbPassword', e.target.value)} /></div>
              </div>
            )}
          </div>

          {/* Output type */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Generate</h3>
            <div className="grid grid-cols-3 gap-2">
              {[{ val: 'dockerfile', label: 'Dockerfile' }, { val: 'compose', label: 'Compose' }, { val: 'both', label: 'Both' }].map(opt => (
                <button key={opt.val} onClick={() => set('outputType', opt.val)}
                  className={`py-2 rounded-lg border text-xs font-medium transition-all
                    ${form.outputType === opt.val ? 'bg-blue-600/30 border-blue-500 text-blue-300' : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full py-3 justify-center text-base bg-blue-600 hover:bg-blue-500 shadow-blue-900/30">
            {loading ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Generating...</> : '🐳 Generate Docker Files'}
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
