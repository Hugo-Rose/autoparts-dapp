use anchor_lang::prelude::*;

/// One account per registered user. PDA, seeds `["user", owner]`.
///
/// Keeps the number of parts the user currently owns, so that the 4-part
/// limit is checked in O(1) instead of scanning every part account.
#[account]
#[derive(InitSpace)]
pub struct UserProfile {
    /// Wallet this profile belongs to.
    pub owner: Pubkey,
    /// Parts currently owned (incremented on mint / reception, decremented on transfer).
    pub part_count: u8,
    /// Registration time, from `Clock::get()`.
    pub registered_at: i64,
    pub bump: u8,
}
