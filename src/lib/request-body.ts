// Bound the stream as well as Content-Length. Chunked requests may omit it.
export async function readBody(request: Request, maxBytes: number) {
  if (Number(request.headers.get("content-length")) > maxBytes) return { status: 413 } as const;
  const reader = request.body?.getReader();
  if (!reader) return { status: 400 } as const;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return { status: 413 } as const;
      }
      body += decoder.decode(value, { stream: true });
    }
    return { status: 200, body: body + decoder.decode() } as const;
  } catch {
    return { status: 400 } as const;
  }
}
