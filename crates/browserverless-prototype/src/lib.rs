//! Toy browser rendering engine prototype.
//!
//! This crate follows Matt Brubeck's "Let's build a browser engine!" series:
//! HTML → DOM, CSS → stylesheet, style tree, layout tree, display list, canvas.
//! It is intentionally incomplete and independent of the production Servo
//! embedder.

pub mod css;
pub mod dom;
pub mod html;
pub mod layout;
pub mod network;
pub mod paint;
pub mod renderer;
pub mod style;
