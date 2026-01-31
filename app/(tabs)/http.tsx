/**
 * HTTP screen - HTTP request testing interface.
 *
 * Full-featured HTTP tester with:
 * - URL input with validation
 * - Method picker (GET, POST, PUT, PATCH, DELETE, etc.)
 * - Headers editor (add/remove/toggle)
 * - Body editor for POST/PUT/PATCH
 * - Response panel with status, headers, body
 * - Copy/Clear functionality
 * - Full logging integration
 */

import React, { useState, useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { Screen, Card, spacing } from '@/components';
import {
  HttpRequestForm,
  HttpResponsePanel,
  DEFAULT_HTTP_FORM_STATE,
  HttpMethod,
} from '@/features/http';
import { useLogs } from '@/hooks';
import { httpClient, formatBytes, formatDuration } from '@/lib';
import { HttpResponse, HttpHeader } from '@/types';

/**
 * HTTP testing screen component.
 */
export default function HttpScreen(): React.JSX.Element {
  const { logHttp } = useLogs();

  // Form state
  const [url, setUrl] = useState(DEFAULT_HTTP_FORM_STATE.url);
  const [method, setMethod] = useState<HttpMethod>(DEFAULT_HTTP_FORM_STATE.method);
  const [headers, setHeaders] = useState<HttpHeader[]>(DEFAULT_HTTP_FORM_STATE.headers);
  const [body, setBody] = useState(DEFAULT_HTTP_FORM_STATE.body);
  const [followRedirects, setFollowRedirects] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Response state
  const [response, setResponse] = useState<HttpResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * Send HTTP request.
   */
  const handleSend = useCallback(async () => {
    if (!url.trim()) return;

    setIsLoading(true);
    setResponse(null);
    setError(null);

    // Build request summary for logging
    const activeHeaders = headers.filter((h) => h.enabled && h.key.trim());
    const hasBody = ['POST', 'PUT', 'PATCH'].includes(method) && body.trim();

    // Log outgoing request
    logHttp('sent', `${method} ${url.trim()}`);

    // Log headers if any custom ones
    if (activeHeaders.length > 0) {
      const headerSummary = activeHeaders.map((h) => `${h.key}: ${h.value}`).join(', ');
      logHttp(
        'sent',
        `Headers: ${headerSummary.substring(0, 100)}${headerSummary.length > 100 ? '...' : ''}`
      );
    }

    try {
      const result = await httpClient.request({
        url: url.trim(),
        method,
        headers: activeHeaders,
        body: hasBody ? body : undefined,
      });

      if (result.error) {
        setError(result.error);
        logHttp('error', `Request failed: ${result.error}`);
      } else if (result.response) {
        setResponse(result.response);

        // Log successful response
        logHttp(
          'received',
          `${result.response.status} ${result.response.statusText} (${formatDuration(result.response.duration)}, ${formatBytes(result.response.size)})`
        );

        // Log response preview (truncated for large responses)
        if (result.response.body) {
          const preview = result.response.body.substring(0, 200);
          const truncated = result.response.body.length > 200;
          logHttp('received', `Body: ${preview}${truncated ? '...' : ''}`);
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      logHttp('error', `Request failed: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [url, method, headers, body, logHttp]);

  /**
   * Clear response and error state.
   */
  const handleClear = useCallback(() => {
    setResponse(null);
    setError(null);
  }, []);

  return (
    <Screen scroll padding>
      {/* Request Configuration */}
      <Card title="Request" style={styles.card}>
        <HttpRequestForm
          url={url}
          onUrlChange={setUrl}
          method={method}
          onMethodChange={setMethod}
          headers={headers}
          onHeadersChange={setHeaders}
          body={body}
          onBodyChange={setBody}
          followRedirects={followRedirects}
          onFollowRedirectsChange={setFollowRedirects}
          isLoading={isLoading}
          onSend={handleSend}
        />
      </Card>

      {/* Response Panel */}
      <Card title="Response" style={styles.card}>
        <HttpResponsePanel
          response={response}
          error={error}
          isLoading={isLoading}
          onClear={handleClear}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.lg,
  },
});
