use anchor_lang::prelude::*;

use crate::{
    constants::{CONFIG_SEED, PART_SEED, USER_SEED},
    errors::ErrorCode,
    state::{Config, Part, PartType, UserProfile},
};

/// Creates a new part owned by the signer.
///
/// The part PDA is derived from `config.part_count`, so the client computes
/// it from the current counter: `["part", part_count as u64 LE]`.
#[derive(Accounts)]
pub struct MintPart<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(mut, seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        seeds = [USER_SEED, owner.key().as_ref()],
        bump = user_profile.bump
    )]
    pub user_profile: Account<'info, UserProfile>,
    #[account(
        init,
        payer = owner,
        space = 8 + Part::INIT_SPACE,
        seeds = [PART_SEED, config.part_count.to_le_bytes().as_ref()],
        bump
    )]
    pub part: Account<'info, Part>,
    pub system_program: Program<'info, System>,
}

pub fn handle_mint_part(
    ctx: Context<MintPart>,
    name: String,
    part_type: PartType,
    value: u64,
    ipfs_cid: String,
) -> Result<()> {
    Part::validate_metadata(&name, value, &ipfs_cid)?;

    let config = &mut ctx.accounts.config;
    let profile = &mut ctx.accounts.user_profile;
    require!(
        config.can_own_one_more(profile.part_count),
        ErrorCode::MaxPartsReached
    );

    let now = Clock::get()?.unix_timestamp;
    let part = &mut ctx.accounts.part;
    part.owner = ctx.accounts.owner.key();
    part.id = config.part_count;
    part.name = name;
    part.part_type = part_type;
    part.value = value;
    part.ipfs_cid = ipfs_cid;
    part.previous_owners = Vec::new();
    part.created_at = now;
    part.last_transfer_at = 0;
    part.locked_until = 0;
    part.last_action_at = now;
    part.bump = ctx.bumps.part;

    config.part_count += 1;
    profile.part_count += 1;

    msg!(
        "Part #{} minted: {:?} \"{}\" value={} cid={}",
        part.id,
        part.part_type,
        part.name,
        part.value,
        part.ipfs_cid
    );
    Ok(())
}
