use anchor_lang::prelude::*;

use crate::constants::{MAX_CID_LEN, MAX_NAME_LEN, MAX_PREVIOUS_OWNERS};
use crate::errors::ErrorCode;

/// Part category, from the least to the most trusted level.
#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, Debug, InitSpace)]
pub enum PartType {
    /// Level 1: removed from a vehicle and sold as is.
    Occasion,
    /// Level 2: refurbished by a professional.
    Reconditionnee,
    /// Level 3: refurbished and checked against a standard.
    Certifiee,
}

impl PartType {
    /// Trust level, 1 to 3 (see docs/cas-usage.md, section 3).
    pub fn level(&self) -> u8 {
        match self {
            PartType::Occasion => 1,
            PartType::Reconditionnee => 2,
            PartType::Certifiee => 3,
        }
    }
}

/// One car part. PDA, seeds `["part", id (u64, little endian)]`.
///
/// `owner` is the first field so that clients can list the parts of a wallet
/// with a single `memcmp` filter at offset 8 (right after the discriminator).
#[account]
#[derive(InitSpace)]
pub struct Part {
    /// Current owner.
    pub owner: Pubkey,
    /// Sequential id, taken from `Config.part_count` at mint time.
    pub id: u64,
    #[max_len(MAX_NAME_LEN)]
    pub name: String,
    pub part_type: PartType,
    /// Declared value, in euro cents.
    pub value: u64,
    /// CID of the reference document on IPFS (the `hash` field of the metadata JSON).
    #[max_len(MAX_CID_LEN)]
    pub ipfs_cid: String,
    /// Previous owners, oldest first, capped at `MAX_PREVIOUS_OWNERS`.
    #[max_len(MAX_PREVIOUS_OWNERS)]
    pub previous_owners: Vec<Pubkey>,
    /// Mint time, from `Clock::get()`.
    pub created_at: i64,
    /// Time of the last transfer, 0 if the part never changed hands.
    pub last_transfer_at: i64,
    /// Part B: the part cannot be traded before this time (0 = not locked).
    pub locked_until: i64,
    /// Part B: time of the last action on the part, for the cooldown.
    pub last_action_at: i64,
    pub bump: u8,
}

impl Part {
    /// Checks the user-supplied metadata before a part is created.
    pub fn validate_metadata(name: &str, value: u64, ipfs_cid: &str) -> Result<()> {
        require!(
            !name.trim().is_empty() && name.len() <= MAX_NAME_LEN,
            ErrorCode::InvalidName
        );
        require!(value > 0, ErrorCode::InvalidValue);
        require!(
            !ipfs_cid.is_empty()
                && ipfs_cid.len() <= MAX_CID_LEN
                && ipfs_cid.bytes().all(|b| b.is_ascii_alphanumeric()),
            ErrorCode::InvalidCid
        );
        Ok(())
    }

    /// Moves the part to `new_owner` at time `now` and records the history.
    ///
    /// The current owner is appended to `previous_owners`; when the list is
    /// full, the oldest entry is dropped so that the account size stays fixed.
    /// Shared by `transfer_part` and, in part B, by `accept_offer`.
    pub fn record_transfer(&mut self, new_owner: Pubkey, now: i64) {
        if self.previous_owners.len() >= MAX_PREVIOUS_OWNERS {
            self.previous_owners.remove(0);
        }
        self.previous_owners.push(self.owner);
        self.owner = new_owner;
        self.last_transfer_at = now;
        self.last_action_at = now;
    }
}
