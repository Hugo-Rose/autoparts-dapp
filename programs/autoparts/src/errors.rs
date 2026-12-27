//! Program error codes.
//!
//! Anchor numbers custom errors from 6000 in declaration order: never reorder
//! or remove a variant, only append new ones at the end of the enum.

use anchor_lang::prelude::*;

#[error_code]
pub enum ErrorCode {
    // ----- Part A (Hugo) -----
    #[msg("Invalid configuration: max_parts must be greater than 0 and durations must not be negative")]
    InvalidConfig,
    #[msg("Only the admin can perform this action")]
    Unauthorized,
    #[msg("This user already owns the maximum number of parts")]
    MaxPartsReached,
    #[msg("Part name must be between 1 and 32 bytes and not blank")]
    InvalidName,
    #[msg("IPFS CID must be 1 to 64 alphanumeric characters")]
    InvalidCid,
    #[msg("Part value must be greater than zero")]
    InvalidValue,
    #[msg("Only the current owner can transfer this part")]
    NotPartOwner,
    #[msg("A part cannot be transferred to its current owner")]
    TransferToSelf,
    #[msg("Only the program's upgrade authority can initialize the configuration")]
    NotUpgradeAuthority,

    // ----- Part B (Hamza) -----
    #[msg("This part is still under cooldown")]
    CooldownActive,
    #[msg("This part is locked and cannot be traded yet")]
    PartLocked,
    #[msg("Exchange between Occasion and Certifiee is forbidden (level gap too large)")]
    CategoryGapTooLarge,
    #[msg("The lower-level part must have a value >= the higher-level part")]
    InsufficientValue,
    #[msg("Only the maker can cancel this offer")]
    NotOfferMaker,
    #[msg("The taker does not own the requested part")]
    NotTakerPartOwner,
    #[msg("A part cannot be traded with itself")]
    SamePartTrade,
    #[msg("Both parts belong to the same user")]
    TradeWithSelf,
    #[msg("A part changed owner since this offer was created")]
    StaleOffer,
}
