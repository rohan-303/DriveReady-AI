import { PropsWithChildren, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { useAppStore } from "@/store/appStore";

const queryClient = new QueryClient();

function Bootstrapper({ children }: PropsWithChildren) {
  const bootstrap = useAppStore((state) => state.bootstrap);

  useEffect(() => {
    bootstrap().catch(() => undefined);
  }, [bootstrap]);

  return <>{children}</>;
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Bootstrapper>{children}</Bootstrapper>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
