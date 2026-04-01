import { Router, Request, Response } from 'express';
import {
  DeploySchema, ServerSetupSchema, CicdSchema,
  DockerSchema, MonitoringSchema, SecuritySchema, VpsSchema
} from '../lib/validator';
import { generateDeploy }       from '../modules/deploy';
import { generateServerSetup }  from '../modules/serverSetup';
import { generateCicd }         from '../modules/cicd';
import { generateDocker }       from '../modules/docker';
import { generateMonitoring }   from '../modules/monitoring';
import { generateSecurity }     from '../modules/security';
import { generateVps }          from '../modules/vps';

export const generateRouter = Router();

const MODULE_MAP: Record<string, { schema: any; generator: (input: any) => Record<string, string> }> = {
  deploy:       { schema: DeploySchema,       generator: generateDeploy },
  'server-setup': { schema: ServerSetupSchema, generator: generateServerSetup },
  cicd:         { schema: CicdSchema,         generator: generateCicd },
  docker:       { schema: DockerSchema,       generator: generateDocker },
  monitoring:   { schema: MonitoringSchema,   generator: generateMonitoring },
  security:     { schema: SecuritySchema,     generator: generateSecurity },
  vps:          { schema: VpsSchema,          generator: generateVps },
};

generateRouter.post('/:module', (req: Request, res: Response) => {
  const { module } = req.params;
  const moduleConfig = MODULE_MAP[module];

  if (!moduleConfig) {
    res.status(404).json({ error: `Unknown module: ${module}` });
    return;
  }

  const parsed = moduleConfig.schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const output = moduleConfig.generator(parsed.data);
    res.json({ success: true, files: output, module });
  } catch (err: any) {
    console.error(`[generate/${module}] Error:`, err);
    res.status(500).json({ error: err.message || 'Generation failed' });
  }
});
