use craby::{prelude::*, throw};
use rayon::prelude::*;
use crate::ffi::bridging::*;
use crate::generated::*;

pub struct RnRustThreading {
    ctx: Context,
}

fn fibonacci(n: u64) -> u64 {
    match n { 0 => 0, 1 => 1, _ => fibonacci(n - 1) + fibonacci(n - 2) }
}

fn fibonacci_parallel(n: u64) -> u64 {
    // Below threshold: recurse sequentially (spawning threads for tiny
    // problems has more overhead than it saves)
    const THRESHOLD: u64 = 20;

    if n <= THRESHOLD {
        return fibonacci(n);
    }

    // rayon::join forks two closures onto the thread pool concurrently
    let (a, b) = rayon::join(
        || fibonacci_parallel(n - 1),
        || fibonacci_parallel(n - 2),
    );
    a + b
}

#[craby_module]
impl RnRustThreadingSpec for RnRustThreading {
    fn bench_single_thread(&mut self, n: Number) -> Promise<String> {
        let start = std::time::Instant::now();
        let val = fibonacci(n as u64);
        promise::resolve(format!(
            "🕒 Time: {}s\n🧬 Fibonacci Value: {}",
            start.elapsed().as_secs(),
            val
        ))
    }
    fn bench_multi_thread(&mut self,n: Number) -> Promise<String> {
        let start = std::time::Instant::now();
        let value = fibonacci_parallel(n as u64);
        promise::resolve(format!(
                     "🕒 Time: {}s\n🧬 Fibonacci Value: {}",
                     start.elapsed().as_secs(),
                     value
                 ))
    }

    fn set_file_path(&mut self, file_path: &str) -> Promise<String> {
        eprintln!("File path: {}", file_path);
        promise::resolve(file_path.to_string())
    }
}
