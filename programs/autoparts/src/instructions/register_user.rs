use anchor_lang::prelude::*;

use crate::{constants::USER_SEED, state::UserProfile};

/// Creates the `UserProfile` of the signer. Required before owning a part.
/// Registering twice fails: the PDA already exists.
#[derive(Accounts)]
pub struct RegisterUser<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(
        init,
        payer = owner,
        space = 8 + UserProfile::INIT_SPACE,
        seeds = [USER_SEED, owner.key().as_ref()],
        bump
    )]
    pub user_profile: Account<'info, UserProfile>,
    pub system_program: Program<'info, System>,
}

pub fn handle_register_user(ctx: Context<RegisterUser>) -> Result<()> {
    let profile = &mut ctx.accounts.user_profile;
    profile.owner = ctx.accounts.owner.key();
    profile.part_count = 0;
    profile.registered_at = Clock::get()?.unix_timestamp;
    profile.bump = ctx.bumps.user_profile;

    msg!("User registered: {}", profile.owner);
    Ok(())
}
