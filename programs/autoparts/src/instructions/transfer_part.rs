use anchor_lang::prelude::*;

use crate::{
    constants::{CONFIG_SEED, PART_SEED, USER_SEED},
    errors::ErrorCode,
    instructions::timing,
    state::{Config, Part, UserProfile},
};

/// Transfers a part from its current owner (signer) to another registered user.
///
/// The recipient is identified by its `UserProfile`: a wallet that never
/// called `register_user` cannot receive a part.
#[derive(Accounts)]
pub struct TransferPart<'info> {
    pub owner: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        seeds = [PART_SEED, part.id.to_le_bytes().as_ref()],
        bump = part.bump,
        has_one = owner @ ErrorCode::NotPartOwner
    )]
    pub part: Account<'info, Part>,
    #[account(
        mut,
        seeds = [USER_SEED, owner.key().as_ref()],
        bump = from_profile.bump
    )]
    pub from_profile: Account<'info, UserProfile>,
    // `dup`: Anchor 1.x rejects a mutable account passed twice with the
    // generic ConstraintDuplicateMutableAccount before any custom constraint.
    // We opt out here so that a transfer to oneself fails with the explicit
    // TransferToSelf error below; the two profiles can therefore never alias
    // when the handler runs.
    #[account(
        mut,
        dup,
        seeds = [USER_SEED, to_profile.owner.as_ref()],
        bump = to_profile.bump,
        constraint = to_profile.owner != owner.key() @ ErrorCode::TransferToSelf
    )]
    pub to_profile: Account<'info, UserProfile>,
}

pub fn handle_transfer_part(ctx: Context<TransferPart>) -> Result<()> {
    let config = &ctx.accounts.config;
    let to_profile = &mut ctx.accounts.to_profile;
    require!(
        config.can_own_one_more(to_profile.part_count),
        ErrorCode::MaxPartsReached
    );

    let now = Clock::get()?.unix_timestamp;
    let part = &mut ctx.accounts.part;

    // Part B: enforce cooldown and lock before transfer.
    timing::require_tradeable(part, config, now)?;

    let from = part.owner;
    part.record_transfer(to_profile.owner, now);

    // Part B: lock the part at its new owner.
    timing::apply_lock(part, config, now);

    ctx.accounts.from_profile.part_count -= 1;
    to_profile.part_count += 1;

    msg!("Part #{} transferred from {} to {}", part.id, from, part.owner);
    Ok(())
}
