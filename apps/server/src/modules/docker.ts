import { renderTemplate } from '../lib/templateEngine';
import type { DockerInput } from '../lib/validator';

export function generateDocker(input: DockerInput): Record<string, string> {
  const data = {
    ...input,
    isNode: input.appType === 'node',
    isPython: input.appType === 'python',
    isPHP: input.appType === 'php',
  };

  const output: Record<string, string> = {};

  if (input.outputType === 'dockerfile' || input.outputType === 'both') {
    output['Dockerfile'] = renderTemplate('docker/Dockerfile.hbs', data);
  }

  if (input.outputType === 'compose' || input.outputType === 'both') {
    output['docker-compose.yml'] = renderTemplate('docker/docker-compose.yml.hbs', data);
  }

  return output;
}
