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

/// Maximum number of parts a user may own at the same time.
#[constant]
pub const DEFAULT_MAX_PARTS: u8 = 4;

/// Minimum delay between two actions on a part (5 minutes), used by part B.
#[constant]
pub const DEFAULT_COOLDOWN_SECS: i64 = 300;

/// Lock applied to a freshly acquired part (10 minutes), used by part B.
#[constant]
pub const DEFAULT_LOCK_SECS: i64 = 600;
