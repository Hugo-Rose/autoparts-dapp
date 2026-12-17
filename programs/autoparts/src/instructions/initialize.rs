use anchor_lang::prelude::*;

use anchor_lang::solana_program::bpf_loader_upgradeable;

use crate::{constants::CONFIG_SEED, errors::ErrorCode, state::Config};

/// Creates the single `Config` account. The signer becomes the admin.
///
/// Only the program's upgrade authority may call it: otherwise anyone watching
/// the deployment could call `initialize` first and become admin. The authority
/// is read from the program's `ProgramData` account (BPF upgradeable loader),
/// whose address is derived from the program ID, so it cannot be substituted.
#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,
    /// This program itself: `Program<Autoparts>` checks its address.
    pub program: Program<'info, crate::program::Autoparts>,
    #[account(
        seeds = [program.key().as_ref()],
        bump,
        seeds::program = bpf_loader_upgradeable::ID,
        constraint = program_data.upgrade_authority_address == Some(admin.key())
            @ ErrorCode::NotUpgradeAuthority
    )]
    pub program_data: Account<'info, ProgramData>,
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
