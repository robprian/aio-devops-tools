'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from './Toaster';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface Preset {
  module: string;
  config: Record<string, unknown>;
  savedAt: string;
}

interface PresetManagerProps {
  module: string;
  currentConfig: Record<string, unknown>;
  onLoad: (config: Record<string, unknown>) => void;
}

export function PresetManager({ module, currentConfig, onLoad }: PresetManagerProps) {
  const [presets, setPresets] = useState<Record<string, Preset>>({});
  const [isOpen, setIsOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  const modulePresets = Object.entries(presets).filter(([, p]) => p.module === module);

  const fetchPresets = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/presets`);
      if (res.ok) setPresets(await res.json());
    } catch {
      // silently fail — presets are optional
    }
  }, []);

  useEffect(() => {
    if (isOpen) fetchPresets();
  }, [isOpen, fetchPresets]);

  const handleSave = async () => {
    if (!saveName.trim()) { toast('Enter a preset name', 'error'); return; }
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/presets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: saveName.trim(), module, config: currentConfig }),
      });
      if (!res.ok) throw new Error('Save failed');
      toast(`Preset "${saveName}" saved!`, 'success');
      setSaveName('');
      await fetchPresets();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLoad = (config: Record<string, unknown>) => {
    onLoad(config);
    setIsOpen(false);
    toast('Preset loaded!', 'success');
  };

  const handleDelete = async (name: string) => {
    setLoading(true);
    try {
      await fetch(`${API}/api/presets/${encodeURIComponent(name)}`, { method: 'DELETE' });
      toast(`Preset "${name}" deleted`, 'success');
      await fetchPresets();
    } catch {
      toast('Delete failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn-secondary text-xs gap-1.5"
        title="Save / Load presets"
      >
        <span>💾</span> Presets
        {modulePresets.length > 0 && (
          <span className="badge-indigo ml-1">{modulePresets.length}</span>
        )}
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          {/* Dropdown panel */}
          <div className="absolute right-0 top-full mt-2 w-72 z-50 card shadow-2xl shadow-black/60 border border-gray-700/80 animate-fade-in-up">
            <h4 className="text-sm font-semibold text-gray-200 mb-3">💾 Preset Manager</h4>

            {/* Save current config */}
            <div className="flex gap-2 mb-4">
              <input
                className="input flex-1 text-xs py-2"
                placeholder="Preset name…"
                value={saveName}
                onChange={e => setSaveName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSave()}
              />
              <button
                onClick={handleSave}
                disabled={saving || !saveName.trim()}
                className="btn-primary text-xs px-3 py-2 shrink-0"
              >
                {saving ? '…' : 'Save'}
              </button>
            </div>

            {/* Presets list */}
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {modulePresets.length === 0 ? (
                <p className="text-xs text-gray-600 text-center py-3">
                  No presets for this module yet.
                </p>
              ) : (
                modulePresets.map(([name, preset]) => (
                  <div
                    key={name}
                    className="flex items-center gap-2 p-2 rounded-lg bg-gray-800/60 border border-gray-700/50 hover:border-gray-600 transition-all"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-200 truncate">{name}</p>
                      <p className="text-[10px] text-gray-500">
                        {new Date(preset.savedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleLoad(preset.config)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-medium px-2 py-1 rounded hover:bg-indigo-900/20 transition-all shrink-0"
                    >
                      Load
                    </button>
                    <button
                      onClick={() => handleDelete(name)}
                      disabled={loading}
                      className="text-xs text-red-400 hover:text-red-300 px-1.5 py-1 rounded hover:bg-red-900/20 transition-all shrink-0"
                      title="Delete preset"
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
