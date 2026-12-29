use std::collections::{HashMap, HashSet};
use std::fmt::Write as _;

pub type AttrMap = HashMap<String, String>;

#[derive(Debug, Clone, PartialEq)]
pub struct Node {
    pub children: Vec<Node>,
    pub node_type: NodeType,
}

#[derive(Debug, Clone, PartialEq)]
pub enum NodeType {
    Text(String),
    Comment(String),
    Element(ElementData),
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct ElementData {
    pub tag_name: String,
    pub attributes: AttrMap,
}

impl ElementData {
    pub fn id(&self) -> Option<&String> {
        self.attributes.get("id")
    }

    pub fn classes(&self) -> HashSet<&str> {
        self.attributes
            .get("class")
            .map(|classes| classes.split_whitespace().collect())
            .unwrap_or_default()
    }
}

pub fn text(data: impl Into<String>) -> Node {
    Node {
        children: Vec::new(),
        node_type: NodeType::Text(data.into()),
    }
}

pub fn comment(data: impl Into<String>) -> Node {
    Node {
        children: Vec::new(),
        node_type: NodeType::Comment(data.into()),
    }
}

pub fn elem(tag_name: impl Into<String>, attrs: AttrMap, children: Vec<Node>) -> Node {
    Node {
        children,
        node_type: NodeType::Element(ElementData {
            tag_name: tag_name.into(),
            attributes: attrs,
        }),
    }
}

pub fn pretty_print(node: &Node) -> String {
    let mut output = String::new();
    write_node(node, 0, &mut output);
    output
}

fn write_node(node: &Node, indent: usize, output: &mut String) {
    let padding = "  ".repeat(indent);
    match &node.node_type {
        NodeType::Text(text) => {
            let _ = writeln!(output, "{padding}#text({:?})", text.trim());
        }
        NodeType::Comment(comment) => {
            let _ = writeln!(output, "{padding}<!--{}-->", comment.trim());
        }
        NodeType::Element(element) => {
            let _ = write!(output, "{padding}<{}", element.tag_name);
            let mut attrs: Vec<_> = element.attributes.iter().collect();
            attrs.sort_by_key(|(left, _)| *left);
            for (name, value) in attrs {
                let _ = write!(output, " {name}=\"{value}\"");
            }
            let _ = writeln!(output, ">");
        }
    }

    for child in &node.children {
        write_node(child, indent + 1, output);
    }

    if let NodeType::Element(element) = &node.node_type {
        let _ = writeln!(output, "{padding}</{}>", element.tag_name);
    }
}
