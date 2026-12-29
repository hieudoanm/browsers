use crate::dom::{self, AttrMap, Node};
use std::collections::HashMap;
use std::error::Error;
use std::fmt;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ParseError {
    pub message: String,
    pub position: usize,
}

impl ParseError {
    fn new(message: impl Into<String>, position: usize) -> Self {
        Self {
            message: message.into(),
            position,
        }
    }
}

impl fmt::Display for ParseError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            f,
            "HTML parse error at byte {}: {}",
            self.position, self.message
        )
    }
}

impl Error for ParseError {}

struct Parser<'a> {
    pos: usize,
    input: &'a str,
}

impl<'a> Parser<'a> {
    fn next_char(&self) -> Option<char> {
        self.input.get(self.pos..)?.chars().next()
    }

    fn starts_with(&self, needle: &str) -> bool {
        self.input
            .get(self.pos..)
            .is_some_and(|rest| rest.starts_with(needle))
    }

    fn eof(&self) -> bool {
        self.pos >= self.input.len()
    }

    fn consume_char(&mut self) -> Result<char, ParseError> {
        let c = self
            .next_char()
            .ok_or_else(|| ParseError::new("unexpected end of input", self.pos))?;
        self.pos += c.len_utf8();
        Ok(c)
    }

    fn consume_while(&mut self, test: impl Fn(char) -> bool) -> String {
        let mut result = String::new();
        while let Some(c) = self.next_char() {
            if !test(c) {
                break;
            }
            result.push(c);
            self.pos += c.len_utf8();
        }
        result
    }

    fn consume_whitespace(&mut self) {
        self.consume_while(char::is_whitespace);
    }

    fn expect(&mut self, expected: &str) -> Result<(), ParseError> {
        if self.starts_with(expected) {
            self.pos += expected.len();
            Ok(())
        } else {
            Err(ParseError::new(format!("expected {expected:?}"), self.pos))
        }
    }

    fn parse_name(&mut self) -> Result<String, ParseError> {
        let name = self.consume_while(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_');
        if name.is_empty() {
            Err(ParseError::new(
                "expected a tag or attribute name",
                self.pos,
            ))
        } else {
            Ok(name)
        }
    }

    fn parse_node(&mut self) -> Result<Node, ParseError> {
        if self.starts_with("<!--") {
            self.parse_comment()
        } else if self.starts_with("<") {
            self.parse_element()
        } else {
            self.parse_text()
        }
    }

    fn parse_text(&mut self) -> Result<Node, ParseError> {
        Ok(dom::text(self.consume_while(|c| c != '<')))
    }

    fn parse_comment(&mut self) -> Result<Node, ParseError> {
        self.expect("<!--")?;
        let mut content = String::new();
        while !self.eof() && !self.starts_with("-->") {
            content.push(self.consume_char()?);
        }
        self.expect("-->")?;
        Ok(dom::comment(content))
    }

    fn parse_element(&mut self) -> Result<Node, ParseError> {
        self.expect("<")?;
        if self.starts_with("/") || self.starts_with("!") {
            return Err(ParseError::new("expected an opening tag", self.pos));
        }
        let tag_name = self.parse_name()?;
        let attrs = self.parse_attributes()?;
        self.expect(">")?;

        let children = self.parse_nodes()?;

        self.expect("</")?;
        let closing_name = self.parse_name()?;
        if closing_name != tag_name {
            return Err(ParseError::new(
                format!("mismatched closing tag: expected </{tag_name}>, found </{closing_name}>"),
                self.pos,
            ));
        }
        self.expect(">")?;

        Ok(dom::elem(tag_name, attrs, children))
    }

    fn parse_attr(&mut self) -> Result<(String, String), ParseError> {
        let name = self.parse_name()?;
        self.expect("=")?;
        let value = self.parse_attr_value()?;
        Ok((name, value))
    }

    fn parse_attr_value(&mut self) -> Result<String, ParseError> {
        let open_quote = self.consume_char()?;
        if open_quote != '"' && open_quote != '\'' {
            return Err(ParseError::new(
                "attribute values must be quoted",
                self.pos - 1,
            ));
        }
        let value = self.consume_while(|c| c != open_quote);
        let close_quote = self.consume_char()?;
        if close_quote != open_quote {
            return Err(ParseError::new(
                "unterminated attribute value",
                self.pos - 1,
            ));
        }
        Ok(value)
    }

    fn parse_attributes(&mut self) -> Result<AttrMap, ParseError> {
        let mut attributes = HashMap::new();
        loop {
            self.consume_whitespace();
            if self.next_char() == Some('>') {
                break;
            }
            if self.eof() {
                return Err(ParseError::new("unterminated opening tag", self.pos));
            }
            let (name, value) = self.parse_attr()?;
            attributes.insert(name, value);
        }
        Ok(attributes)
    }

    fn parse_nodes(&mut self) -> Result<Vec<Node>, ParseError> {
        let mut nodes = Vec::new();
        loop {
            self.consume_whitespace();
            if self.eof() || self.starts_with("</") {
                break;
            }
            nodes.push(self.parse_node()?);
        }
        Ok(nodes)
    }
}

/// Parse an HTML document in the deliberately small dialect described by
/// robinson part 2. Balanced tags, quoted attributes, text, and comments are
/// supported; malformed input returns an error instead of being repaired.
pub fn parse(source: &str) -> Result<Node, ParseError> {
    let mut nodes = Parser {
        pos: 0,
        input: source,
    }
    .parse_nodes()?;
    if nodes.len() == 1 {
        Ok(nodes.remove(0))
    } else {
        Ok(dom::elem("html", HashMap::new(), nodes))
    }
}
