import type { NativeModule } from 'craby-modules';
import { NativeModuleRegistry } from 'craby-modules';

interface Spec extends NativeModule {
  bench_single_thread(n : number): Promise<string>;
  bench_multi_thread(n : number): Promise<string>;
  setFilePath(filePath : string): Promise<string>;
}

export default NativeModuleRegistry.getEnforcing<Spec>('RnRustThreading');
