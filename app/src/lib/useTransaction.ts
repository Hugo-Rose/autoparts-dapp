import { useCallback, useState } from "react";
import { describeError } from "./errors";

export interface TxState {
  pending: boolean;
  /** Signature of the last successful transaction. */
  signature?: string;
  /** Success message of the last action. */
  success?: string;
  /** Error message of the last action. */
  error?: string;
}

/**
 * Wraps an action that sends a transaction: tracks the pending state and turns
 * program errors into readable messages. Returns true on success.
 */
export function useTransaction() {
  const [state, setState] = useState<TxState>({ pending: false });

  const run = useCallback(async (action: () => Promise<string | void>, success: string) => {
    setState({ pending: true });
    try {
      const signature = (await action()) || undefined;
      setState({ pending: false, signature, success });
      return true;
    } catch (err) {
      console.error(err);
      setState({ pending: false, error: describeError(err) });
      return false;
    }
  }, []);

  return { state, run };
}
