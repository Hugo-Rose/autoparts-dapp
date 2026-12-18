use anchor_lang::prelude::*;

use crate::{
    constants::{CONFIG_SEED, OFFER_SEED, PART_SEED, USER_SEED},
    errors::ErrorCode,
    instructions::timing,
    state::{Config, Part, TradeOffer, UserProfile},
};

/// Accepts a trade offer: the taker gives `taker_part` and receives `maker_part`.
/// Both parts swap owners atomically. The offer account is closed afterwards.
#[derive(Accounts)]
pub struct AcceptOffer<'info> {
    #[account(mut)]
    pub taker: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    /// CHECK: the maker wallet, receives rent from closing the offer.
    #[account(mut, address = offer.maker)]
    pub maker: UncheckedAccount<'info>,
    #[account(
        mut,
        seeds = [USER_SEED, offer.maker.as_ref()],
        bump = maker_profile.bump
    )]
    pub maker_profile: Account<'info, UserProfile>,
    #[account(
        mut,
        seeds = [USER_SEED, taker.key().as_ref()],
        bump = taker_profile.bump
    )]
    pub taker_profile: Account<'info, UserProfile>,
    #[account(
        mut,
        seeds = [PART_SEED, maker_part.id.to_le_bytes().as_ref()],
        bump = maker_part.bump,
        constraint = maker_part.owner == offer.maker @ ErrorCode::NotPartOwner
    )]
    pub maker_part: Account<'info, Part>,
    #[account(
        mut,
        seeds = [PART_SEED, taker_part.id.to_le_bytes().as_ref()],
        bump = taker_part.bump,
        constraint = taker_part.owner == taker.key() @ ErrorCode::NotTakerPartOwner
    )]
    pub taker_part: Account<'info, Part>,
    #[account(
        mut,
        close = maker,
        seeds = [OFFER_SEED, offer.maker.as_ref(), maker_part.key().as_ref()],
        bump = offer.bump,
        constraint = offer.taker == taker.key() @ ErrorCode::NotTakerPartOwner,
        constraint = offer.maker_part == maker_part.key() @ ErrorCode::NotPartOwner,
        constraint = offer.taker_part == taker_part.key() @ ErrorCode::NotTakerPartOwner,
    )]
    pub offer: Account<'info, TradeOffer>,
}

pub fn handle_accept_offer(ctx: Context<AcceptOffer>) -> Result<()> {
    let config = &ctx.accounts.config;
    let maker_part = &mut ctx.accounts.maker_part;
    let taker_part = &mut ctx.accounts.taker_part;
    let now = Clock::get()?.unix_timestamp;

    // C5: both parts must be out of cooldown and unlocked.
    timing::require_tradeable(maker_part, config, now)?;
    timing::require_tradeable(taker_part, config, now)?;

    // Cannot trade a part with itself (should not happen, but verify).
    require!(
        maker_part.key() != taker_part.key(),
        ErrorCode::SamePartTrade
    );

    // ---- Category conversion rules (C1–C4) ----
    let maker_level = maker_part.part_type.level();
    let taker_level = taker_part.part_type.level();
    let gap = (maker_level as i8 - taker_level as i8).unsigned_abs();

    // C3: Occasion <-> Certifiee (gap of 2) is forbidden.
    require!(gap <= 1, ErrorCode::CategoryGapTooLarge);

    // C2: if levels differ by 1, the lower-level part must have value >= the higher-level part.
    if gap == 1 {
        let (lower, higher) = if maker_level < taker_level {
            (maker_part.value, taker_part.value)
        } else {
            (taker_part.value, maker_part.value)
        };
        require!(lower >= higher, ErrorCode::InsufficientValue);
    }
    // C1: same category -> free exchange (no value check).
    // C4: categories never change, only owners swap.

    // ---- Atomic swap ----
    let maker_key = ctx.accounts.offer.maker;
    let taker_key = ctx.accounts.taker.key();

    // R2 safety: an exchange is 1-for-1 so counts stay the same, but verify anyway.
    let maker_profile = &ctx.accounts.maker_profile;
    let taker_profile = &ctx.accounts.taker_profile;
    require!(
        config.can_own_one_more(maker_profile.part_count - 1),
        ErrorCode::MaxPartsReached
    );
    require!(
        config.can_own_one_more(taker_profile.part_count - 1),
        ErrorCode::MaxPartsReached
    );

    maker_part.record_transfer(taker_key, now);
    taker_part.record_transfer(maker_key, now);

    // C5: lock both parts at their new owners.
    timing::apply_lock(maker_part, config, now);
    timing::apply_lock(taker_part, config, now);

    msg!(
        "Trade executed: part {} ({}) <-> part {} ({})",
        maker_part.id,
        taker_key,
        taker_part.id,
        maker_key
    );
    Ok(())
}
