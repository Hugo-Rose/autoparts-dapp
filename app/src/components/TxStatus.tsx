import type { TxState } from "../lib/useTransaction";
import { explorerUrl } from "../lib/format";

/** Feedback line under a form or a button that sends a transaction. */
export function TxStatus({ state }: { state: TxState }) {
  if (state.pending) return <p className="notice notice--pending">Transaction en cours…</p>;
  if (state.error) return <p className="notice notice--error">{state.error}</p>;
  if (state.success)
    return (
      <p className="notice notice--success">
        {state.success}
        {state.signature && (
          <>
            {" "}
            <a href={explorerUrl("tx", state.signature)} target="_blank" rel="noreferrer">
              voir la transaction
            </a>
          </>
        )}
      </p>
    );
  return null;
}
