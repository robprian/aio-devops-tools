import { renderTemplate } from '../lib/templateEngine';
import type { ServerSetupInput } from '../lib/validator';

export function generateServerSetup(input: ServerSetupInput): Record<string, string> {
  const output: Record<string, string> = {};

  if (input.outputFormat === 'bash') {
    output['server-setup.sh'] = renderTemplate('bash/server-setup.sh.hbs', input);
  } else {
    output['server-setup.yml'] = renderTemplate('ansible/server-setup.yml.hbs', input);
  }

  return output;
}
