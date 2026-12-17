use anchor_lang::prelude::*;

use crate::errors::ErrorCode;

/// Global parameters of the program. Single PDA, seeds `["config"]`.
#[account]
#[derive(InitSpace)]
pub struct Config {
    /// Account allowed to change the parameters.
    pub admin: Pubkey,
    /// Maximum number of parts a user may own (4 by default).
    pub max_parts: u8,
    /// Minimum delay between two actions on a part, in seconds (300 by default).
    pub cooldown_secs: i64,
    /// Lock applied after a part is acquired, in seconds (600 by default).
    pub lock_secs: i64,
    /// Number of parts minted so far; also the id of the next part.
    pub part_count: u64,
    pub bump: u8,
}

impl Config {
    /// Checks parameters before they are written to the account.
    pub fn validate_params(max_parts: u8, cooldown_secs: i64, lock_secs: i64) -> Result<()> {
        require!(
            max_parts > 0 && cooldown_secs >= 0 && lock_secs >= 0,
            ErrorCode::InvalidConfig
        );
        Ok(())
    }

    /// Whether a user owning `owned` parts may receive one more.
    pub fn can_own_one_more(&self, owned: u8) -> bool {
        owned < self.max_parts
    }
}
