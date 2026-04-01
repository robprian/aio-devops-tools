import { renderTemplate } from '../lib/templateEngine';
import type { CicdInput } from '../lib/validator';

export function generateCicd(input: CicdInput): Record<string, string> {
  const data = {
    ...input,
    isNode: input.appType === 'node',
    isPython: input.appType === 'python',
    isPHP: input.appType === 'php',
    isDocker: input.deployMethod === 'docker',
  };

  const output: Record<string, string> = {};

  if (input.deployMethod === 'ssh') {
    output['deploy-ssh.yml'] = renderTemplate('github-actions/deploy-ssh.yml.hbs', data);
  } else {
    output['deploy-docker.yml'] = renderTemplate('github-actions/deploy-docker.yml.hbs', data);
  }

  if (input.enableRollback) {
    output['rollback.yml'] = renderTemplate('github-actions/rollback.yml.hbs', data);
  }

  return output;
}
