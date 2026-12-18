use anchor_lang::prelude::*;

use crate::{errors::ErrorCode, state::{Config, Part}};

/// Checks that a part is not under cooldown (R7) and not locked (R8).
/// Must be called before any action that moves or offers a part.
pub fn require_tradeable(part: &Part, config: &Config, now: i64) -> Result<()> {
    require!(
        now >= part.last_action_at + config.cooldown_secs,
        ErrorCode::CooldownActive
    );
    require!(
        now >= part.locked_until,
        ErrorCode::PartLocked
    );
    Ok(())
}

/// Applies the post-acquisition lock: the part cannot be traded for `lock_secs`
/// after a transfer or exchange.
pub fn apply_lock(part: &mut Part, config: &Config, now: i64) {
    part.locked_until = now + config.lock_secs;
    part.last_action_at = now;
}
