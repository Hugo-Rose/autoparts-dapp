use anchor_lang::prelude::*;

use crate::{
    constants::OFFER_SEED,
    errors::ErrorCode,
    state::TradeOffer,
};

/// Cancels an offer, returning the rent to the maker.
#[derive(Accounts)]
pub struct CancelOffer<'info> {
    #[account(mut)]
    pub maker: Signer<'info>,
    #[account(
        mut,
        close = maker,
        seeds = [OFFER_SEED, offer.maker.as_ref(), offer.maker_part.as_ref()],
        bump = offer.bump,
        constraint = offer.maker == maker.key() @ ErrorCode::NotOfferMaker
    )]
    pub offer: Account<'info, TradeOffer>,
}

pub fn handle_cancel_offer(ctx: Context<CancelOffer>) -> Result<()> {
    msg!(
        "Offer cancelled: {} withdrew offer for part {}",
        ctx.accounts.offer.maker,
        ctx.accounts.offer.maker_part
    );
    Ok(())
}
