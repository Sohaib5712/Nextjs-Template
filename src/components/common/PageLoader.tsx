import { Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/cn";

interface PageLoaderProps {
  className?: string;
  fullscreen?: boolean;
}

export function PageLoader({ className, fullscreen = true }: PageLoaderProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center",
        fullscreen && "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm",
        className,
      )}
    >
      <Loader2 className="size-8 animate-spin text-primary" />
    </div>
  );
}
