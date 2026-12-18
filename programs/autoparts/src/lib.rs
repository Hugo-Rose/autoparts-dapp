//! AutoParts: on-chain traceability of car parts.
//!
//! Module layout (see docs/plan.md):
//! - `constants`    seeds and default parameters
//! - `errors`       program error codes
//! - `state`        account structs (Config, UserProfile, Part, TradeOffer)
//! - `instructions` one file per instruction handler

pub mod constants;
pub mod errors;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("6MHDYVpxq4ofHDtNDy77vtEnePiDfx2Qw9snT5MxAHwH");

#[program]
pub mod autoparts {
    use super::*;

    /// Creates the global `Config` (admin = signer).
    pub fn initialize(
        ctx: Context<Initialize>,
        max_parts: u8,
        cooldown_secs: i64,
        lock_secs: i64,
    ) -> Result<()> {
        instructions::initialize::handle_initialize(ctx, max_parts, cooldown_secs, lock_secs)
    }

    /// Changes the parameters stored in `Config` (admin only).
    pub fn update_config(
        ctx: Context<UpdateConfig>,
        max_parts: u8,
        cooldown_secs: i64,
        lock_secs: i64,
    ) -> Result<()> {
        instructions::update_config::handle_update_config(ctx, max_parts, cooldown_secs, lock_secs)
    }

    /// Creates the `UserProfile` of the signer.
    pub fn register_user(ctx: Context<RegisterUser>) -> Result<()> {
        instructions::register_user::handle_register_user(ctx)
    }

    /// Creates a part owned by the signer (4 parts max per user).
    pub fn mint_part(
        ctx: Context<MintPart>,
        name: String,
        part_type: PartType,
        value: u64,
        ipfs_cid: String,
    ) -> Result<()> {
        instructions::mint_part::handle_mint_part(ctx, name, part_type, value, ipfs_cid)
    }

    /// Transfers a part to another registered user (recipient limited to 4 parts).
    pub fn transfer_part(ctx: Context<TransferPart>) -> Result<()> {
        instructions::transfer_part::handle_transfer_part(ctx)
    }

    /// Creates a trade offer: the maker proposes one of their parts for another user's part.
    pub fn create_offer(ctx: Context<CreateOffer>) -> Result<()> {
        instructions::create_offer::handle_create_offer(ctx)
    }

    /// Cancels an existing trade offer (maker only). Rent is returned.
    pub fn cancel_offer(ctx: Context<CancelOffer>) -> Result<()> {
        instructions::cancel_offer::handle_cancel_offer(ctx)
    }

    /// Accepts a trade offer: atomic swap of two parts with category rules (C1–C5).
    pub fn accept_offer(ctx: Context<AcceptOffer>) -> Result<()> {
        instructions::accept_offer::handle_accept_offer(ctx)
    }
}
