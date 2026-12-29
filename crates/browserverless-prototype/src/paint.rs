use crate::css::{Color, Value};
use crate::layout::{BoxType, LayoutBox, Rect};

pub type DisplayList = Vec<DisplayCommand>;

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum DisplayCommand {
    SolidColor(Color, Rect),
}

#[derive(Debug, Clone, PartialEq)]
pub struct Canvas {
    pub pixels: Vec<Color>,
    pub width: usize,
    pub height: usize,
}

impl Canvas {
    pub fn new(width: usize, height: usize) -> Self {
        Canvas {
            pixels: vec![Color::WHITE; width * height],
            width,
            height,
        }
    }

    pub fn pixel_at(&self, x: usize, y: usize) -> Option<Color> {
        if x >= self.width || y >= self.height {
            None
        } else {
            self.pixels.get(y * self.width + x).copied()
        }
    }

    pub fn paint_item(&mut self, item: &DisplayCommand) {
        match *item {
            DisplayCommand::SolidColor(color, rect) => {
                let x0 = rect.x.clamp(0.0, self.width as f32) as usize;
                let y0 = rect.y.clamp(0.0, self.height as f32) as usize;
                let x1 = (rect.x + rect.width).clamp(0.0, self.width as f32) as usize;
                let y1 = (rect.y + rect.height).clamp(0.0, self.height as f32) as usize;

                for y in y0..y1 {
                    for x in x0..x1 {
                        let index = x + y * self.width;
                        self.pixels[index] = composite(self.pixels[index], color);
                    }
                }
            }
        }
    }
}

fn composite(dst: Color, src: Color) -> Color {
    if src.a == 255 {
        return src;
    }
    if src.a == 0 {
        return dst;
    }

    let src_a = f32::from(src.a) / 255.0;
    let dst_a = f32::from(dst.a) / 255.0;
    let out_a = src_a + dst_a * (1.0 - src_a);
    if out_a == 0.0 {
        return Color::TRANSPARENT;
    }

    let channel = |src_channel, dst_channel| {
        ((f32::from(src_channel) * src_a + f32::from(dst_channel) * dst_a * (1.0 - src_a)) / out_a)
            .round() as u8
    };

    Color::rgba(
        channel(src.r, dst.r),
        channel(src.g, dst.g),
        channel(src.b, dst.b),
        (out_a * 255.0).round() as u8,
    )
}

/// Paint a layout tree to an in-memory pixel canvas.
pub fn paint(layout_root: &LayoutBox<'_>, bounds: Rect) -> Canvas {
    let display_list = build_display_list(layout_root);
    let mut canvas = Canvas::new(bounds.width as usize, bounds.height as usize);
    for item in &display_list {
        canvas.paint_item(item);
    }
    canvas
}

pub fn build_display_list(layout_root: &LayoutBox<'_>) -> DisplayList {
    let mut list = Vec::new();
    render_layout_box(&mut list, layout_root);
    list
}

fn render_layout_box(list: &mut DisplayList, layout_box: &LayoutBox<'_>) {
    render_background(list, layout_box);
    render_borders(list, layout_box);

    for child in &layout_box.children {
        render_layout_box(list, child);
    }
}

fn render_background(list: &mut DisplayList, layout_box: &LayoutBox<'_>) {
    if let Some(color) = get_color(layout_box, "background") {
        list.push(DisplayCommand::SolidColor(
            color,
            layout_box.dimensions.border_box(),
        ));
    }
}

fn render_borders(list: &mut DisplayList, layout_box: &LayoutBox<'_>) {
    let Some(color) = get_color(layout_box, "border-color") else {
        return;
    };

    let dimensions = &layout_box.dimensions;
    let border_box = dimensions.border_box();

    list.push(DisplayCommand::SolidColor(
        color,
        Rect::new(
            border_box.x,
            border_box.y,
            dimensions.border.left,
            border_box.height,
        ),
    ));
    list.push(DisplayCommand::SolidColor(
        color,
        Rect::new(
            border_box.x + border_box.width - dimensions.border.right,
            border_box.y,
            dimensions.border.right,
            border_box.height,
        ),
    ));
    list.push(DisplayCommand::SolidColor(
        color,
        Rect::new(
            border_box.x,
            border_box.y,
            border_box.width,
            dimensions.border.top,
        ),
    ));
    list.push(DisplayCommand::SolidColor(
        color,
        Rect::new(
            border_box.x,
            border_box.y + border_box.height - dimensions.border.bottom,
            border_box.width,
            dimensions.border.bottom,
        ),
    ));
}

fn get_color(layout_box: &LayoutBox<'_>, name: &str) -> Option<Color> {
    match layout_box.box_type {
        BoxType::BlockNode(style) | BoxType::InlineNode(style) => match style.value(name) {
            Some(Value::ColorValue(color)) => Some(color),
            _ => None,
        },
        BoxType::AnonymousBlock => None,
    }
}
