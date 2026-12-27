use anchor_lang::prelude::*;

use crate::{
    constants::{CONFIG_SEED, OFFER_SEED, PART_SEED, USER_SEED},
    errors::ErrorCode,
    instructions::{timing, trade_rules},
    state::{Config, Part, TradeOffer, UserProfile},
};

/// Creates a trade offer: the maker proposes `maker_part` for `taker_part`.
#[derive(Accounts)]
pub struct CreateOffer<'info> {
    #[account(mut)]
    pub maker: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        seeds = [USER_SEED, maker.key().as_ref()],
        bump = maker_profile.bump
    )]
    pub maker_profile: Account<'info, UserProfile>,
    #[account(
        seeds = [PART_SEED, maker_part.id.to_le_bytes().as_ref()],
        bump = maker_part.bump,
        has_one = owner @ ErrorCode::NotPartOwner,
    )]
    pub maker_part: Account<'info, Part>,
    /// CHECK: alias for `maker` so that `has_one` works on `maker_part`.
    #[account(address = maker.key())]
    pub owner: UncheckedAccount<'info>,
    #[account(
        seeds = [PART_SEED, taker_part.id.to_le_bytes().as_ref()],
        bump = taker_part.bump,
    )]
    pub taker_part: Account<'info, Part>,
    #[account(
        init,
        payer = maker,
        space = 8 + TradeOffer::INIT_SPACE,
        seeds = [OFFER_SEED, maker.key().as_ref(), maker_part.key().as_ref()],
        bump
    )]
    pub offer: Account<'info, TradeOffer>,
    pub system_program: Program<'info, System>,
}

pub fn handle_create_offer(ctx: Context<CreateOffer>) -> Result<()> {
    let config = &ctx.accounts.config;
    let maker_part = &ctx.accounts.maker_part;
    let taker_part = &ctx.accounts.taker_part;

    // Cannot trade a part with itself.
    require!(
        maker_part.key() != taker_part.key(),
        ErrorCode::SamePartTrade
    );
    // Nor with another part of the same user.
    require!(
        taker_part.owner != ctx.accounts.maker.key(),
        ErrorCode::TradeWithSelf
    );

    // Both parts must be tradeable (cooldown + lock).
    let now = Clock::get()?.unix_timestamp;
    timing::require_tradeable(maker_part, config, now)?;
    timing::require_tradeable(taker_part, config, now)?;

    // C1-C3: refuse now an offer that could never be accepted.
    trade_rules::require_exchangeable(maker_part, taker_part)?;

    let offer = &mut ctx.accounts.offer;
    offer.maker = ctx.accounts.maker.key();
    offer.maker_part = maker_part.key();
    offer.taker_part = taker_part.key();
    offer.taker = taker_part.owner;
    offer.created_at = now;
    offer.bump = ctx.bumps.offer;

    msg!(
        "Offer created: {} offers part {} for part {}",
        offer.maker,
        offer.maker_part,
        offer.taker_part
    );
    Ok(())
}
