import { NodeSDK } from "@opentelemetry/sdk-node";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions";

let sdk: NodeSDK | undefined;

/**
 * Inert unless OTEL_EXPORTER_OTLP_ENDPOINT is set - without a collector to send spans
 * to, starting this would just add overhead for nothing. Point it at any OTLP-compatible
 * backend (an OpenTelemetry Collector, Jaeger, Tempo, Honeycomb, Datadog's OTLP endpoint,
 * etc.) and every request gets a trace/span id, including outgoing http/fetch calls the
 * request handler makes.
 */
export function initTracing(): void {
  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT;
  if (!endpoint) return;

  sdk = new NodeSDK({
    resource: resourceFromAttributes({ [ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME ?? "forgejs-api" }),
    traceExporter: new OTLPTraceExporter({ url: endpoint }),
    instrumentations: [new HttpInstrumentation()],
  });
  sdk.start();
}

export async function shutdownTracing(): Promise<void> {
  await sdk?.shutdown();
}
