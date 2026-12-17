//! Instruction handlers, one file per instruction under `instructions/`.

pub mod initialize;
pub mod register_user;
pub mod update_config;

pub use initialize::*;
pub use register_user::*;
pub use update_config::*;
