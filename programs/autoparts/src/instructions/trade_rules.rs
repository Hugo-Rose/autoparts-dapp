use anchor_lang::prelude::*;

use crate::{errors::ErrorCode, state::{Part, TradeOffer}};

/// Category conversion rules C1 to C3 (see docs/cas-usage.md, section 5).
///
/// Checked by `create_offer`, so that an offer nobody could accept is never
/// stored, and again by `accept_offer`, which performs the exchange.
pub fn require_exchangeable(a: &Part, b: &Part) -> Result<()> {
    let (lower, higher) = if a.part_type.level() <= b.part_type.level() {
        (a, b)
    } else {
        (b, a)
    };
    let gap = higher.part_type.level() - lower.part_type.level();

    // C3: Occasion <-> Certifiee (gap of 2) is forbidden.
    require!(gap <= 1, ErrorCode::CategoryGapTooLarge);
    // C2: the lower-level part must be worth at least the higher-level one.
    // C1: same category, no value condition.
    require!(
        gap == 0 || lower.value >= higher.value,
        ErrorCode::InsufficientValue
    );
    Ok(())
}

/// Rejects an offer older than the last change of owner of `part`.
///
/// Without this check, an offer left open when its part is transferred would
/// become acceptable again if the part ever came back to the same owner.
pub fn require_offer_current(offer: &TradeOffer, part: &Part) -> Result<()> {
    require!(
        part.last_transfer_at <= offer.created_at,
        ErrorCode::StaleOffer
    );
    Ok(())
}
