import { renderTemplate } from '../lib/templateEngine';
import type { MonitoringInput } from '../lib/validator';

export function generateMonitoring(input: MonitoringInput): Record<string, string> {
  const output: Record<string, string> = {};

  output['prometheus.yml'] = renderTemplate('docker/prometheus.yml.hbs', input);

  // Compose for full monitoring stack
  output['docker-compose.monitoring.yml'] = renderTemplate('docker/docker-compose.yml.hbs', {
    appName: input.appName,
    port: input.appPort,
    usePostgres: false,
    useRedis: false,
    useNginx: false,
    usePrometheus: true,
    grafanaPort: input.grafanaPort,
    grafanaPassword: input.grafanaPassword,
    enableNodeExporter: input.enableNodeExporter,
    targets: input.targets,
  });

  return output;
}
