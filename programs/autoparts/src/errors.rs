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
}
