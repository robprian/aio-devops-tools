import { renderTemplate } from '../lib/templateEngine';
import type { DeployInput } from '../lib/validator';

export function generateDeploy(input: DeployInput): Record<string, string> {
  const appDir = input.domain.replace(/\./g, '-');
  const data = {
    ...input,
    appDir,
    isNode: input.appType === 'node',
    isPython: input.appType === 'python',
    isPHP: input.appType === 'php',
  };

  const output: Record<string, string> = {};

  if (input.outputFormat === 'bash') {
    output['deploy.sh'] = renderTemplate('bash/deploy.sh.hbs', data);
    output['nginx.conf'] = renderTemplate('nginx/app-proxy.conf.hbs', { ...data, appName: appDir });
  } else {
    output['deploy.yml'] = renderTemplate('ansible/deploy.yml.hbs', data);
  }

  return output;
}
