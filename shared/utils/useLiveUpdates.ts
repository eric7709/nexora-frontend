'use client';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/shared/api/productionApi';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

/** Listens for the server's "something changed" signal and refreshes what is on screen. */
export function useLiveUpdates() {
  const client = useQueryClient();

  useEffect(() => {
    const controller = new AbortController();
    let timer: number | undefined;
    let delay = 1000;
    let connectedBefore = false;

    // Several saves in quick succession cause one refresh.
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void client.invalidateQueries(), 300);
    };

    // fetch rather than EventSource, because EventSource cannot send the login token.
    const listen = async () => {
      while (!controller.signal.aborted) {
        try {
          const response = await fetch(`${BASE_URL}/api/events`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            signal: controller.signal,
          });
          if (response.status === 401 || response.status === 403) await authApi.me(); // renews an expired token
          if (!response.ok || !response.body) throw new Error('No event stream');
          if (connectedBefore) refresh(); // catch up on anything missed while disconnected
          connectedBefore = true;
          delay = 1000;
          const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
          let buffer = '';
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            const events = (buffer + value).split('\n\n');
            buffer = events.pop() ?? '';
            if (events.some((event) => /^event: ?change$/m.test(event))) refresh();
          }
        } catch {
          // Server restarting or offline: wait, then try again.
        }
        if (controller.signal.aborted) return;
        await new Promise((resolve) => window.setTimeout(resolve, delay));
        delay = Math.min(delay * 2, 30_000);
      }
    };
    void listen();

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [client]);
}
