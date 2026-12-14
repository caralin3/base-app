import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { createRunnerBridge } from '@/lib/coding/runner-bridge';

import CodeSandbox, { type CodeSandboxHandle } from './code-sandbox';

/**
 * A code runner backed by a hidden sandbox WebView. Render `sandbox`
 * somewhere on the screen; then `await runner.run(...)`.
 */
export const useCodeRunner = () => {
  // Must be an object ref: Expo's DOM wrapper only fills object refs with
  // the component's imperative handle, never callback refs.
  const sandboxRef = useRef<CodeSandboxHandle>(null);
  const [runner] = useState(() => createRunnerBridge());

  useEffect(() => {
    runner.connect((id, request) =>
      sandboxRef.current?.run(id, JSON.stringify(request))
    );
    return () => runner.dispose();
  }, [runner]);

  const sandbox = (
    <View pointerEvents="none" style={styles.hidden}>
      <CodeSandbox
        ref={sandboxRef}
        onReady={async () => runner.setReady()}
        onResult={async (id, result) => runner.resolve(id, result)}
        dom={{ style: styles.webview }}
      />
    </View>
  );

  return { runner, sandbox };
};

const styles = StyleSheet.create({
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    overflow: 'hidden',
  },
  webview: { width: 1, height: 1 },
});
