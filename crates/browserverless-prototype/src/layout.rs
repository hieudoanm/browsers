use crate::css::{Unit, Value};
use crate::style::{Display, StyledNode};
use std::error::Error;
use std::fmt;

#[derive(Debug, Clone, Copy, PartialEq, Default)]
pub struct Rect {
    pub x: f32,
    pub y: f32,
    pub width: f32,
    pub height: f32,
}

impl Rect {
    pub fn new(x: f32, y: f32, width: f32, height: f32) -> Self {
        Self {
            x,
            y,
            width,
            height,
        }
    }

    pub fn expanded_by(self, edge: EdgeSizes) -> Rect {
        Rect {
            x: self.x - edge.left,
            y: self.y - edge.top,
            width: self.width + edge.left + edge.right,
            height: self.height + edge.top + edge.bottom,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Default)]
pub struct EdgeSizes {
    pub left: f32,
    pub right: f32,
    pub top: f32,
    pub bottom: f32,
}

#[derive(Debug, Clone, Copy, PartialEq, Default)]
pub struct Dimensions {
    pub content: Rect,
    pub padding: EdgeSizes,
    pub border: EdgeSizes,
    pub margin: EdgeSizes,
}

impl Dimensions {
    pub fn viewport(width: f32, height: f32) -> Self {
        Dimensions {
            content: Rect::new(0.0, 0.0, width, height),
            padding: EdgeSizes::default(),
            border: EdgeSizes::default(),
            margin: EdgeSizes::default(),
        }
    }

    pub fn padding_box(self) -> Rect {
        self.content.expanded_by(self.padding)
    }

    pub fn border_box(self) -> Rect {
        self.padding_box().expanded_by(self.border)
    }

    pub fn margin_box(self) -> Rect {
        self.border_box().expanded_by(self.margin)
    }
}

#[derive(Debug)]
pub struct LayoutBox<'a> {
    pub dimensions: Dimensions,
    pub box_type: BoxType<'a>,
    pub children: Vec<LayoutBox<'a>>,
}

#[derive(Debug)]
pub enum BoxType<'a> {
    BlockNode(&'a StyledNode<'a>),
    InlineNode(&'a StyledNode<'a>),
    AnonymousBlock,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LayoutError {
    RootDisplayNone,
}

impl fmt::Display for LayoutError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            LayoutError::RootDisplayNone => write!(f, "root node has display: none"),
        }
    }
}

impl Error for LayoutError {}

impl<'a> LayoutBox<'a> {
    pub fn new(box_type: BoxType<'a>) -> Self {
        LayoutBox {
            dimensions: Dimensions::default(),
            box_type,
            children: Vec::new(),
        }
    }

    fn get_inline_container(&mut self) -> &mut LayoutBox<'a> {
        match self.box_type {
            BoxType::InlineNode(_) | BoxType::AnonymousBlock => self,
            BoxType::BlockNode(_) => {
                let last_is_anonymous = self
                    .children
                    .last()
                    .is_some_and(|child| matches!(child.box_type, BoxType::AnonymousBlock));
                if !last_is_anonymous {
                    self.children.push(LayoutBox::new(BoxType::AnonymousBlock));
                }
                self.children
                    .last_mut()
                    .expect("anonymous inline container was just inserted")
            }
        }
    }

    /// Lay out a box and its descendants. Inline and anonymous boxes currently
    /// use the same block-layout approximation; true inline/text layout is
    /// outside robinson part 6.
    pub fn layout(&mut self, containing_block: Dimensions) {
        match self.box_type {
            BoxType::BlockNode(_) | BoxType::InlineNode(_) | BoxType::AnonymousBlock => {
                self.layout_block(containing_block)
            }
        }
    }

    fn layout_block(&mut self, containing_block: Dimensions) {
        self.calculate_block_width(containing_block);
        self.calculate_block_position(containing_block);
        self.layout_block_children();
        self.calculate_block_height();
    }

    fn style_node(&self) -> Option<&StyledNode<'a>> {
        match self.box_type {
            BoxType::BlockNode(node) | BoxType::InlineNode(node) => Some(node),
            BoxType::AnonymousBlock => None,
        }
    }

    fn calculate_block_width(&mut self, containing_block: Dimensions) {
        let style = self.style_node();
        let auto = Value::Keyword("auto".to_string());
        let zero = Value::Length(0.0, Unit::Px);

        let mut width = lookup(style, "width", "width", &auto);
        let mut margin_left = lookup(style, "margin-left", "margin", &zero);
        let mut margin_right = lookup(style, "margin-right", "margin", &zero);
        let border_left = lookup(style, "border-left-width", "border-width", &zero);
        let border_right = lookup(style, "border-right-width", "border-width", &zero);
        let padding_left = lookup(style, "padding-left", "padding", &zero);
        let padding_right = lookup(style, "padding-right", "padding", &zero);

        let total = [
            &margin_left,
            &margin_right,
            &border_left,
            &border_right,
            &padding_left,
            &padding_right,
            &width,
        ]
        .iter()
        .map(|value| value.to_px())
        .sum::<f32>();

        if width != auto && total > containing_block.content.width {
            if margin_left == auto {
                margin_left = zero.clone();
            }
            if margin_right == auto {
                margin_right = zero.clone();
            }
        }

        let underflow = containing_block.content.width - total;

        match (width == auto, margin_left == auto, margin_right == auto) {
            (false, false, false) => {
                margin_right = Value::Length(margin_right.to_px() + underflow, Unit::Px);
            }
            (false, false, true) => {
                margin_right = Value::Length(underflow, Unit::Px);
            }
            (false, true, false) => {
                margin_left = Value::Length(underflow, Unit::Px);
            }
            (true, _, _) => {
                if margin_left == auto {
                    margin_left = zero.clone();
                }
                if margin_right == auto {
                    margin_right = zero.clone();
                }

                if underflow >= 0.0 {
                    width = Value::Length(underflow, Unit::Px);
                } else {
                    width = zero.clone();
                    margin_right = Value::Length(margin_right.to_px() + underflow, Unit::Px);
                }
            }
            (false, true, true) => {
                margin_left = Value::Length(underflow / 2.0, Unit::Px);
                margin_right = Value::Length(underflow / 2.0, Unit::Px);
            }
        }

        let dimensions = &mut self.dimensions;
        dimensions.content.width = width.to_px();
        dimensions.margin.left = margin_left.to_px();
        dimensions.margin.right = margin_right.to_px();
        dimensions.border.left = border_left.to_px();
        dimensions.border.right = border_right.to_px();
        dimensions.padding.left = padding_left.to_px();
        dimensions.padding.right = padding_right.to_px();
    }

    fn calculate_block_position(&mut self, containing_block: Dimensions) {
        let style = self.style_node();
        let zero = Value::Length(0.0, Unit::Px);

        let margin_top = lookup(style, "margin-top", "margin", &zero).to_px();
        let margin_bottom = lookup(style, "margin-bottom", "margin", &zero).to_px();
        let border_top = lookup(style, "border-top-width", "border-width", &zero).to_px();
        let border_bottom = lookup(style, "border-bottom-width", "border-width", &zero).to_px();
        let padding_top = lookup(style, "padding-top", "padding", &zero).to_px();
        let padding_bottom = lookup(style, "padding-bottom", "padding", &zero).to_px();

        let dimensions = &mut self.dimensions;
        dimensions.margin.top = margin_top;
        dimensions.margin.bottom = margin_bottom;
        dimensions.border.top = border_top;
        dimensions.border.bottom = border_bottom;
        dimensions.padding.top = padding_top;
        dimensions.padding.bottom = padding_bottom;

        dimensions.content.x = containing_block.content.x
            + dimensions.margin.left
            + dimensions.border.left
            + dimensions.padding.left;
        dimensions.content.y = containing_block.content.y
            + containing_block.content.height
            + dimensions.margin.top
            + dimensions.border.top
            + dimensions.padding.top;
    }

    fn layout_block_children(&mut self) {
        for child in &mut self.children {
            let containing_block = self.dimensions;
            child.layout(containing_block);
            self.dimensions.content.height += child.dimensions.margin_box().height;
        }
    }

    fn calculate_block_height(&mut self) {
        if let Some(Value::Length(height, Unit::Px)) =
            self.style_node().and_then(|node| node.value("height"))
        {
            self.dimensions.content.height = height;
        }
    }
}

fn lookup(
    style: Option<&StyledNode<'_>>,
    name: &str,
    fallback_name: &str,
    default: &Value,
) -> Value {
    style
        .and_then(|node| node.value(name))
        .or_else(|| style.and_then(|node| node.value(fallback_name)))
        .unwrap_or_else(|| default.clone())
}

/// Build the layout tree from a styled tree. Nodes with `display: none` are
/// omitted, and consecutive inline children are wrapped in anonymous blocks as
/// described in robinson part 5.
pub fn build_layout_tree<'a>(style_node: &'a StyledNode<'a>) -> Result<LayoutBox<'a>, LayoutError> {
    let box_type = match style_node.display() {
        Display::Block => BoxType::BlockNode(style_node),
        Display::Inline => BoxType::InlineNode(style_node),
        Display::None => return Err(LayoutError::RootDisplayNone),
    };
    let mut root = LayoutBox::new(box_type);

    for child in &style_node.children {
        match child.display() {
            Display::Block => root.children.push(build_layout_tree(child)?),
            Display::Inline => root
                .get_inline_container()
                .children
                .push(build_layout_tree(child)?),
            Display::None => {}
        }
    }

    Ok(root)
}
