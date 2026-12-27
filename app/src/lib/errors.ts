/** French messages for the program's error codes (programs/autoparts/src/errors.rs). */
const PROGRAM_ERRORS: Record<string, string> = {
  InvalidConfig: "Paramètres invalides : au moins 1 pièce, durées positives.",
  Unauthorized: "Seul l'administrateur peut effectuer cette action.",
  MaxPartsReached: "Limite atteinte : un utilisateur possède 4 pièces au maximum.",
  InvalidName: "Le nom doit faire entre 1 et 32 octets.",
  InvalidCid: "CID IPFS invalide (1 à 64 caractères alphanumériques).",
  InvalidValue: "La valeur doit être supérieure à zéro.",
  NotPartOwner: "Seul le propriétaire actuel peut transférer cette pièce.",
  TransferToSelf: "Vous possédez déjà cette pièce.",
  NotUpgradeAuthority:
    "Seule l'autorité de mise à jour du programme (le wallet qui l'a déployé) peut l'initialiser.",
  AccountNotInitialized: "Compte introuvable : le destinataire doit être enregistré.",
  CooldownActive: "Cette pièce est encore en période de cooldown.",
  PartLocked: "Cette pièce est verrouillée et ne peut pas encore être échangée.",
  CategoryGapTooLarge: "Échange interdit entre Occasion et Certifiée (écart de 2 niveaux).",
  InsufficientValue: "La pièce de niveau inférieur doit avoir une valeur >= celle de niveau supérieur.",
  NotOfferMaker: "Seul le créateur de l'offre peut l'annuler.",
  NotTakerPartOwner: "Le destinataire ne possède pas la pièce demandée.",
  SamePartTrade: "Impossible d'échanger une pièce avec elle-même.",
  TradeWithSelf: "Vous possédez déjà la pièce demandée.",
  StaleOffer: "Offre périmée : une des pièces a changé de propriétaire depuis sa création.",
};

/** Human-readable message for an error thrown by the wallet, the RPC or the program. */
export function describeError(err: unknown): string {
  const e = err as { error?: { errorCode?: { code?: string } }; message?: string; name?: string };
  const code = e?.error?.errorCode?.code;
  if (code && PROGRAM_ERRORS[code]) return PROGRAM_ERRORS[code];
  const message = e?.message ?? String(err);
  if (e?.name === "WalletSignTransactionError" || /reject/i.test(message)) {
    return "Transaction refusée dans le wallet.";
  }
  for (const [name, text] of Object.entries(PROGRAM_ERRORS)) {
    if (message.includes(name)) return text;
  }
  if (/insufficient (funds|lamports)|debit an account/i.test(message)) {
    return "Solde insuffisant pour payer la transaction.";
  }
  return message;
}
