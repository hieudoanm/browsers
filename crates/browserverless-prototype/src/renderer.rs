use crate::css::{self, Color};
use crate::html;
use crate::layout::{self, Dimensions, LayoutError, Rect};
use crate::paint::{self, Canvas};
use crate::style;
use image::{ImageBuffer, Rgba};
use std::error::Error;
use std::fmt;
use std::io;
use std::path::Path;

#[derive(Debug)]
pub enum RenderError {
    Html(html::ParseError),
    Css(css::ParseError),
    Layout(LayoutError),
    InvalidViewport,
    Io(io::Error),
    Image(image::ImageError),
    InvalidImageBuffer,
}

impl fmt::Display for RenderError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            RenderError::Html(error) => write!(f, "{error}"),
            RenderError::Css(error) => write!(f, "{error}"),
            RenderError::Layout(error) => write!(f, "layout error: {error}"),
            RenderError::InvalidViewport => write!(f, "viewport dimensions must be positive"),
            RenderError::Io(error) => write!(f, "I/O error: {error}"),
            RenderError::Image(error) => write!(f, "image error: {error}"),
            RenderError::InvalidImageBuffer => write!(f, "could not construct image buffer"),
        }
    }
}

impl Error for RenderError {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        match self {
            RenderError::Html(error) => Some(error),
            RenderError::Css(error) => Some(error),
            RenderError::Layout(error) => Some(error),
            RenderError::Io(error) => Some(error),
            RenderError::Image(error) => Some(error),
            RenderError::InvalidViewport | RenderError::InvalidImageBuffer => None,
        }
    }
}

impl From<html::ParseError> for RenderError {
    fn from(error: html::ParseError) -> Self {
        RenderError::Html(error)
    }
}

impl From<css::ParseError> for RenderError {
    fn from(error: css::ParseError) -> Self {
        RenderError::Css(error)
    }
}

impl From<LayoutError> for RenderError {
    fn from(error: LayoutError) -> Self {
        RenderError::Layout(error)
    }
}

impl From<io::Error> for RenderError {
    fn from(error: io::Error) -> Self {
        RenderError::Io(error)
    }
}

impl From<image::ImageError> for RenderError {
    fn from(error: image::ImageError) -> Self {
        RenderError::Image(error)
    }
}

/// Run the complete toy rendering pipeline:
/// HTML → DOM, CSS → stylesheet, styled tree, layout tree, display list,
/// raster canvas.
pub fn render(
    html_source: &str,
    css_source: &str,
    viewport_width: usize,
    viewport_height: usize,
) -> Result<Canvas, RenderError> {
    if viewport_width == 0 || viewport_height == 0 {
        return Err(RenderError::InvalidViewport);
    }

    let dom = html::parse(html_source)?;
    let stylesheet = css::parse(css_source)?;
    let styled = style::style_tree(&dom, &stylesheet);
    let mut layout_root = layout::build_layout_tree(&styled)?;
    // The initial containing block supplies the viewport width. Its height is
    // zero: `LayoutBox::calculate_block_position` interprets parent height as
    // the position for the next in-flow child, not as a y-offset for the root.
    layout_root.layout(Dimensions::viewport(viewport_width as f32, 0.0));

    Ok(paint::paint(
        &layout_root,
        Rect::new(0.0, 0.0, viewport_width as f32, viewport_height as f32),
    ))
}

pub fn canvas_rgba_bytes(canvas: &Canvas) -> Vec<u8> {
    let mut bytes = Vec::with_capacity(canvas.pixels.len() * 4);
    for Color { r, g, b, a } in &canvas.pixels {
        bytes.extend_from_slice(&[*r, *g, *b, *a]);
    }
    bytes
}

pub fn save_png(canvas: &Canvas, path: impl AsRef<Path>) -> Result<(), RenderError> {
    let bytes = canvas_rgba_bytes(canvas);
    let image = ImageBuffer::<Rgba<u8>, Vec<u8>>::from_raw(
        canvas.width as u32,
        canvas.height as u32,
        bytes,
    )
    .ok_or(RenderError::InvalidImageBuffer)?;
    image.save(path)?;
    Ok(())
}
