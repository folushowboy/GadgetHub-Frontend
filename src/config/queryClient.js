import { QueryClient } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,

      retry: (failureCount, error) => {
        const status = error?.response?.status;

        if (status >= 400 && status < 500) {
          return false;
        }

        return failureCount < 1;
      },

      refetchOnWindowFocus: false,
    },

    mutations: {
      retry: false,
    },
  },
});

export default queryClient;