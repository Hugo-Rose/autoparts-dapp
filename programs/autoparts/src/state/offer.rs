use anchor_lang::prelude::*;

/// A trade offer: the maker proposes `maker_part` in exchange for `taker_part`.
///
/// PDA seeds: `["offer", maker, maker_part]`.
/// One active offer per (maker, maker_part) pair; the maker must cancel before
/// creating a new offer for the same part.
#[account]
#[derive(InitSpace)]
pub struct TradeOffer {
    /// The user who created the offer.
    pub maker: Pubkey,
    /// The part the maker is offering.
    pub maker_part: Pubkey,
    /// The part the maker wants in return.
    pub taker_part: Pubkey,
    /// The expected owner of the taker part (so the offer targets a specific counterparty).
    pub taker: Pubkey,
    /// Creation time, from `Clock::get()`.
    pub created_at: i64,
    pub bump: u8,
}
