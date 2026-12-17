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

declare_id!("6MHDYVpxq4ofHDtNDy77vtEnePiDfx2Qw9snT5MxAHwH");

#[program]
pub mod autoparts {}
