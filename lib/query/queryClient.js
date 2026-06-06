"use client";

import { QueryClient } from "@tanstack/react-query";

let browserQueryClient;

/**
 * Creates a QueryClient with defaults that fit a source-of-truth remote system.
 * @returns {QueryClient}
 */
function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: true,
        staleTime: 0,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

/**
 * Returns a stable browser QueryClient instance.
 * @returns {QueryClient}
 */
export function getQueryClient() {
  if (typeof window === "undefined") {
    return createQueryClient();
  }

  if (!browserQueryClient) {
    browserQueryClient = createQueryClient();
  }

  return browserQueryClient;
}
