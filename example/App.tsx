import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import {RnRustThreading} from 'rn-rust-threading';
import { runJSBenchmark } from './utils/benchmark';

function JSSpinner() {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View style={[styles.spinner, { transform: [{ rotate }] }]}>
      <Text style={styles.spinnerText}>⏳</Text>
    </Animated.View>
  );
}

export default function App() {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const runOnSingleThread = async () => {
    setLoading(true);
    setResult('');
    const ms = await RnRustThreading.bench_single_thread(47);
    setResult(ms);
    setLoading(false);
  };

  const runOnMultiThread = async() => {
      setLoading(true);
      setResult('');
      const ms =  await RnRustThreading.bench_multi_thread(47);
      setResult(ms);
      setLoading(false);
  };

  const runOnJS = () => {
    setLoading(true);
    setResult('');
    setTimeout(() => {
      const ms = runJSBenchmark(47);
      setResult(`✅ JS done in ${ms / 1000}s (UI was frozen the whole time)`);
      setLoading(false);
    }, 50);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>RustCrunch Benchmark</Text>

      {loading && <JSSpinner />}

      <TouchableOpacity style={styles.btn} onPress={runOnJS}>
        <Text style={styles.btnText}>Run fib(47) in JavaScript</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.btn} onPress={runOnSingleThread}>
        <Text style={styles.btnText}>Run fib(47) on single thread</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.btn} onPress={runOnMultiThread}>
        <Text style={styles.btnText}>Run fib(47) on multiple threads</Text>
      </TouchableOpacity>
      {result ? <Text style={styles.result}>{result}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 32 },
  btn: {
    backgroundColor: '#e05c4a',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
    marginVertical: 10,
  },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  result: { marginTop: 20, textAlign: 'center', color: '#444', fontSize: 22 ,fontWeight : 'bold'},
  spinner: { marginBottom: 16 },
  spinnerText: { fontSize: 36 },
});
