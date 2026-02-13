// Naive recursive Fibonacci — intentionally slow
export function fibonacciJS(n: number): number {
  if (n <= 1) return n;
  return fibonacciJS(n - 1) + fibonacciJS(n - 2);
}

// Run a batch and measure wall-clock time
export function runJSBenchmark(n = 42): number {
  const start = Date.now();
  fibonacciJS(n);          // 🔥 Blocks the JS thread entirely
  return Date.now() - start; // Returns elapsed ms
}
