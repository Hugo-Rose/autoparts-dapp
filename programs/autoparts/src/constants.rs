//! PDA seeds and default parameters.
//!
//! The defaults below are only the values proposed when the program is
//! initialized: the live values are stored in the `Config` account so that
//! they stay configurable without redeploying the program.

use anchor_lang::prelude::*;

/// Seed of the single `Config` PDA: `["config"]`.
#[constant]
pub const CONFIG_SEED: &[u8] = b"config";

/// Seed of a `UserProfile` PDA: `["user", owner]`.
#[constant]
pub const USER_SEED: &[u8] = b"user";

/// Seed of a `Part` PDA: `["part", id as u64 little endian]`.
#[constant]
pub const PART_SEED: &[u8] = b"part";

/// Seed of a `TradeOffer` PDA: `["offer", maker, maker_part]`.
#[constant]
pub const OFFER_SEED: &[u8] = b"offer";

/// Maximum length of a part name, in bytes.
pub const MAX_NAME_LEN: usize = 32;

/// Maximum length of an IPFS CID (CIDv0 = 46 chars, CIDv1 base32 = 59 chars).
pub const MAX_CID_LEN: usize = 64;

/// Number of previous owners kept in a `Part` account (fixed account size).
pub const MAX_PREVIOUS_OWNERS: usize = 10;

/// Maximum number of parts a user may own at the same time.
#[constant]
pub const DEFAULT_MAX_PARTS: u8 = 4;

/// Minimum delay between two actions on a part (5 minutes), used by part B.
#[constant]
pub const DEFAULT_COOLDOWN_SECS: i64 = 300;

/// Lock applied to a freshly acquired part (10 minutes), used by part B.
#[constant]
pub const DEFAULT_LOCK_SECS: i64 = 600;
