export async function useStreamReader({ response, onData, onDone }) {
  const reader = response.getReader();
  const decoder = new TextDecoder("utf-8");

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) onData?.(decoder.decode(value, { stream: true }));
  }
  onDone?.();
}
