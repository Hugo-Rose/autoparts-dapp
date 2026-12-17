use anchor_lang::prelude::*;

use crate::{constants::CONFIG_SEED, errors::ErrorCode, state::Config};

/// Lets the admin change the parameters without redeploying the program.
#[derive(Accounts)]
pub struct UpdateConfig<'info> {
    pub admin: Signer<'info>,
    #[account(
        mut,
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = admin @ ErrorCode::Unauthorized
    )]
    pub config: Account<'info, Config>,
}

pub fn handle_update_config(
    ctx: Context<UpdateConfig>,
    max_parts: u8,
    cooldown_secs: i64,
    lock_secs: i64,
) -> Result<()> {
    Config::validate_params(max_parts, cooldown_secs, lock_secs)?;

    let config = &mut ctx.accounts.config;
    config.max_parts = max_parts;
    config.cooldown_secs = cooldown_secs;
    config.lock_secs = lock_secs;

    msg!(
        "Config updated: max_parts={}, cooldown={}s, lock={}s",
        max_parts,
        cooldown_secs,
        lock_secs
    );
    Ok(())
}
