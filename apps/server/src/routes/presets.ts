import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

export const presetsRouter = Router();

const PRESETS_FILE = path.resolve(__dirname, '../../presets.json');

function loadPresets(): Record<string, unknown> {
  if (!fs.existsSync(PRESETS_FILE)) return {};
  return JSON.parse(fs.readFileSync(PRESETS_FILE, 'utf-8'));
}

function savePresets(data: Record<string, unknown>): void {
  fs.writeFileSync(PRESETS_FILE, JSON.stringify(data, null, 2));
}

presetsRouter.get('/', (_req: Request, res: Response) => {
  res.json(loadPresets());
});

presetsRouter.post('/', (req: Request, res: Response) => {
  const { name, module, config } = req.body;
  if (!name || !module || !config) {
    res.status(400).json({ error: 'name, module, and config are required' });
    return;
  }
  const presets = loadPresets();
  presets[name] = { module, config, savedAt: new Date().toISOString() };
  savePresets(presets);
  res.json({ success: true, name });
});

presetsRouter.delete('/:name', (req: Request, res: Response) => {
  const presets = loadPresets();
  if (!presets[req.params.name]) {
    res.status(404).json({ error: 'Preset not found' });
    return;
  }
  delete presets[req.params.name];
  savePresets(presets);
  res.json({ success: true });
});
