use anchor_lang::prelude::*;

use crate::{constants::CONFIG_SEED, state::Config};

/// Creates the single `Config` account. The signer becomes the admin.
#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,
    #[account(
        init,
        payer = admin,
        space = 8 + Config::INIT_SPACE,
        seeds = [CONFIG_SEED],
        bump
    )]
    pub config: Account<'info, Config>,
    pub system_program: Program<'info, System>,
}

pub fn handle_initialize(
    ctx: Context<Initialize>,
    max_parts: u8,
    cooldown_secs: i64,
    lock_secs: i64,
) -> Result<()> {
    Config::validate_params(max_parts, cooldown_secs, lock_secs)?;

    let config = &mut ctx.accounts.config;
    config.admin = ctx.accounts.admin.key();
    config.max_parts = max_parts;
    config.cooldown_secs = cooldown_secs;
    config.lock_secs = lock_secs;
    config.part_count = 0;
    config.bump = ctx.bumps.config;

    msg!(
        "Config initialized: max_parts={}, cooldown={}s, lock={}s",
        max_parts,
        cooldown_secs,
        lock_secs
    );
    Ok(())
}
