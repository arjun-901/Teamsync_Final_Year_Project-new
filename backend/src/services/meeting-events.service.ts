import { Response } from "express";

type WorkspaceId = string;

const workspaceClients = new Map<WorkspaceId, Set<Response>>();

const writeEvent = (res: Response, event: string, data: unknown) => {
  try {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
    // Flush for proxies/nginx
    if (typeof (res as any).flush === "function") {
      (res as any).flush();
    }
  } catch {
    // ignore write errors - client may have disconnected
  }
};

export const addWorkspaceSseClient = (workspaceId: string, res: Response) => {
  res.status(200);
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (res as any).flushHeaders?.();

  // Send initial connected event
  res.write(`: connected\n\n`);

  if (!workspaceClients.has(workspaceId)) {
    workspaceClients.set(workspaceId, new Set());
  }
  workspaceClients.get(workspaceId)!.add(res);

  // Send keep-alive ping every 25 seconds to prevent proxy timeouts
  const keepAliveInterval = setInterval(() => {
    try {
      res.write(`: ping\n\n`);
      if (typeof (res as any).flush === "function") {
        (res as any).flush();
      }
    } catch {
      clearInterval(keepAliveInterval);
    }
  }, 25000);

  // On Vercel, serverless functions time out after ~10s for non-streaming
  // Close connection after 55 seconds to stay under Vercel's limit
  const maxDuration = process.env.VERCEL === "1" ? 55000 : 0;
  let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
  if (maxDuration > 0) {
    timeoutHandle = setTimeout(() => {
      cleanup();
      try {
        res.end();
      } catch {
        // ignore
      }
    }, maxDuration);
  }

  const cleanup = () => {
    clearInterval(keepAliveInterval);
    if (timeoutHandle) clearTimeout(timeoutHandle);

    const set = workspaceClients.get(workspaceId);
    if (set) {
      set.delete(res);
      if (set.size === 0) workspaceClients.delete(workspaceId);
    }
  };

  res.on("close", cleanup);
  res.on("finish", cleanup);

  return () => cleanup();
};

export const broadcastWorkspaceEvent = (
  workspaceId: string,
  event: string,
  data: unknown
) => {
  const set = workspaceClients.get(workspaceId);
  if (!set || set.size === 0) return;

  const deadClients: Response[] = [];

  for (const res of set) {
    try {
      writeEvent(res, event, data);
    } catch {
      deadClients.push(res);
    }
  }

  // Clean up dead clients
  for (const res of deadClients) {
    set.delete(res);
    try {
      res.end();
    } catch {
      // ignore
    }
  }

  if (set.size === 0) workspaceClients.delete(workspaceId);
};
