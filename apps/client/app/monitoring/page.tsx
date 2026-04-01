'use client';

import { useState } from 'react';
import { CodeOutput } from '@/components/CodeOutput';
import { toast } from '@/components/Toaster';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function MonitoringPage() {
  const [form, setForm] = useState({
    appName: 'my-app', appPort: '3000', grafanaPort: '3001',
    grafanaPassword: 'admin', enableNodeExporter: true,
    targets: 'localhost',
  });
  const [files, setFiles] = useState<{ filename: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string | boolean) => setForm(p => ({ ...p, [k]: v }));

  const handleGenerate = async () => {
    if (!form.appName) { toast('App name is required', 'error'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/generate/monitoring`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          appPort: Number(form.appPort),
          grafanaPort: Number(form.grafanaPort),
          targets: form.targets.split(',').map(s => s.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setFiles(Object.entries(data.files).map(([filename, content]) => ({ filename, content: content as string })));
      toast('Monitoring stack generated!', 'success');
    } catch (e: any) { toast(e.message, 'error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 animate-fade-in-up">
        <h1 className="section-title">
          <span className="w-10 h-10 rounded-xl bg-orange-600/20 flex items-center justify-center text-xl">📊</span>
          Monitoring Stack
        </h1>
        <p className="section-desc">Auto-configure Prometheus + Grafana + Node Exporter for full server observability.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-2 space-y-5 animate-slide-in">
          {/* Stack info */}
          <div className="card bg-orange-950/20 border-orange-800/40">
            <h3 className="text-sm font-semibold text-orange-300 mb-3">📦 Stack Includes</h3>
            <div className="space-y-2">
              {[
                { icon: '📊', name: 'Prometheus', desc: 'Metrics collection & storage' },
                { icon: '📈', name: 'Grafana',    desc: 'Visualization dashboards' },
                { icon: '🖥️', name: 'Node Exporter', desc: 'Host-level metrics' },
              ].map(item => (
                <div key={item.name} className="flex items-center gap-3">
                  <span className="text-base">{item.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-orange-200">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Config */}
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-gray-300">Configuration</h3>
            <div><label className="label">App Name</label>
              <input className="input" value={form.appName} onChange={e => set('appName', e.target.value)} /></div>
            <div><label className="label">App Metrics Port</label>
              <input className="input" type="number" value={form.appPort} onChange={e => set('appPort', e.target.value)} /></div>
            <div><label className="label">Grafana Port</label>
              <input className="input" type="number" value={form.grafanaPort} onChange={e => set('grafanaPort', e.target.value)} /></div>
            <div><label className="label">Grafana Admin Password</label>
              <input className="input" type="password" value={form.grafanaPassword} onChange={e => set('grafanaPassword', e.target.value)} /></div>
            <div>
              <label className="label">Scrape Targets (comma-separated)</label>
              <input className="input" placeholder="localhost, 192.168.1.10" value={form.targets}
                onChange={e => set('targets', e.target.value)} />
              <p className="text-xs text-gray-600 mt-1">Port 9100 (Node Exporter) will be appended automatically</p>
            </div>
            <label className={`checkbox-item ${form.enableNodeExporter ? 'border-orange-700/60 bg-orange-950/20' : ''}`}>
              <input type="checkbox" checked={form.enableNodeExporter} onChange={e => set('enableNodeExporter', e.target.checked)} />
              <div><p className="text-sm font-medium text-gray-200">Enable Node Exporter</p>
                <p className="text-xs text-gray-500">CPU, memory, disk, network metrics</p></div>
            </label>
          </div>

          <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full py-3 justify-center text-base bg-orange-600 hover:bg-orange-500 shadow-orange-900/30">
            {loading ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Generating...</> : '📊 Generate Monitoring Stack'}
          </button>

          <div className="card text-xs text-gray-500 space-y-1">
            <p className="font-semibold text-gray-400">After generating:</p>
            <p>1. Run: <code className="text-indigo-400">docker compose -f docker-compose.monitoring.yml up -d</code></p>
            <p>2. Open Grafana at <code className="text-indigo-400">http://your-server:{form.grafanaPort}</code></p>
            <p>3. Add Prometheus datasource → Import dashboard ID <code className="text-indigo-400">1860</code></p>
          </div>
        </div>

        <div className="xl:col-span-3">
          <h3 className="text-sm font-semibold text-gray-400 mb-3">Output</h3>
          <CodeOutput files={files} isLoading={loading} />
        </div>
      </div>
    </div>
  );
}
