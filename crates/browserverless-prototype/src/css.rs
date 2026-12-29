use std::error::Error;
use std::fmt;

pub type Specificity = (usize, usize, usize);

#[derive(Debug, Clone, PartialEq)]
pub struct Stylesheet {
    pub rules: Vec<Rule>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Rule {
    pub selectors: Vec<Selector>,
    pub declarations: Vec<Declaration>,
}

#[derive(Debug, Clone, PartialEq)]
pub enum Selector {
    Simple(SimpleSelector),
}

impl Selector {
    pub fn specificity(&self) -> Specificity {
        match self {
            Selector::Simple(simple) => (
                usize::from(simple.id.is_some()),
                simple.class.len(),
                usize::from(simple.tag_name.is_some()),
            ),
        }
    }
}

#[derive(Debug, Clone, PartialEq, Default)]
pub struct SimpleSelector {
    pub tag_name: Option<String>,
    pub id: Option<String>,
    pub class: Vec<String>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Declaration {
    pub name: String,
    pub value: Value,
}

#[derive(Debug, Clone, PartialEq)]
pub enum Value {
    Keyword(String),
    Length(f32, Unit),
    ColorValue(Color),
}

impl Value {
    pub fn to_px(&self) -> f32 {
        match self {
            Value::Length(value, Unit::Px) => *value,
            _ => 0.0,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Unit {
    Px,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Color {
    pub r: u8,
    pub g: u8,
    pub b: u8,
    pub a: u8,
}

impl Color {
    pub const BLACK: Color = Color::rgb(0, 0, 0);
    pub const WHITE: Color = Color::rgb(255, 255, 255);
    pub const TRANSPARENT: Color = Color::rgba(0, 0, 0, 0);

    pub const fn rgb(r: u8, g: u8, b: u8) -> Self {
        Self { r, g, b, a: 255 }
    }

    pub const fn rgba(r: u8, g: u8, b: u8, a: u8) -> Self {
        Self { r, g, b, a }
    }
}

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
            "CSS parse error at byte {}: {}",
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

    fn expect(&mut self, expected: char) -> Result<(), ParseError> {
        if self.next_char() == Some(expected) {
            self.consume_char()?;
            Ok(())
        } else {
            Err(ParseError::new(format!("expected {expected:?}"), self.pos))
        }
    }

    fn parse_identifier(&mut self) -> Result<String, ParseError> {
        let ident = self.consume_while(valid_identifier_char);
        if ident.is_empty() {
            Err(ParseError::new("expected identifier", self.pos))
        } else {
            Ok(ident)
        }
    }

    fn parse_simple_selector(&mut self) -> Result<SimpleSelector, ParseError> {
        let mut selector = SimpleSelector::default();
        let mut saw_selector_component = false;
        while !self.eof() {
            match self.next_char() {
                Some('#') => {
                    self.consume_char()?;
                    selector.id = Some(self.parse_identifier()?);
                    saw_selector_component = true;
                }
                Some('.') => {
                    self.consume_char()?;
                    selector.class.push(self.parse_identifier()?);
                    saw_selector_component = true;
                }
                Some('*') => {
                    self.consume_char()?;
                    saw_selector_component = true;
                }
                Some(c) if valid_identifier_char(c) => {
                    selector.tag_name = Some(self.parse_identifier()?);
                    saw_selector_component = true;
                }
                _ => break,
            }
        }
        if saw_selector_component {
            Ok(selector)
        } else {
            Err(ParseError::new("empty selector", self.pos))
        }
    }

    fn parse_selectors(&mut self) -> Result<Vec<Selector>, ParseError> {
        let mut selectors = Vec::new();
        loop {
            self.consume_whitespace();
            selectors.push(Selector::Simple(self.parse_simple_selector()?));
            self.consume_whitespace();
            match self.next_char() {
                Some(',') => {
                    self.consume_char()?;
                }
                Some('{') => break,
                Some(c) => {
                    return Err(ParseError::new(
                        format!("unexpected character {c:?} in selector list"),
                        self.pos,
                    ));
                }
                None => return Err(ParseError::new("unterminated selector list", self.pos)),
            }
        }
        selectors.sort_by_key(|selector| std::cmp::Reverse(selector.specificity()));
        Ok(selectors)
    }

    fn parse_rule(&mut self) -> Result<Rule, ParseError> {
        let selectors = self.parse_selectors()?;
        self.expect('{')?;
        let declarations = self.parse_declarations()?;
        self.expect('}')?;
        Ok(Rule {
            selectors,
            declarations,
        })
    }

    fn parse_declarations(&mut self) -> Result<Vec<Declaration>, ParseError> {
        let mut declarations = Vec::new();
        loop {
            self.consume_whitespace();
            if self.next_char() == Some('}') {
                break;
            }
            if self.eof() {
                return Err(ParseError::new("unterminated declaration block", self.pos));
            }
            declarations.push(self.parse_declaration()?);
            self.consume_whitespace();
            match self.next_char() {
                Some(';') => {
                    self.consume_char()?;
                }
                Some('}') => break,
                Some(c) => {
                    return Err(ParseError::new(
                        format!("expected ';' or '}}', found {c:?}"),
                        self.pos,
                    ));
                }
                None => return Err(ParseError::new("unterminated declaration", self.pos)),
            }
        }
        Ok(declarations)
    }

    fn parse_declaration(&mut self) -> Result<Declaration, ParseError> {
        let name = self.parse_identifier()?;
        self.consume_whitespace();
        self.expect(':')?;
        self.consume_whitespace();
        let value = self.parse_value()?;
        Ok(Declaration { name, value })
    }

    fn parse_value(&mut self) -> Result<Value, ParseError> {
        let token = self
            .consume_while(|c| c != ';' && c != '}')
            .trim()
            .to_string();
        if token.is_empty() {
            return Err(ParseError::new("empty declaration value", self.pos));
        }
        if let Some(hex) = token.strip_prefix('#') {
            return parse_hex_color(hex)
                .map(Value::ColorValue)
                .map_err(|message| ParseError::new(message, self.pos.saturating_sub(token.len())));
        }
        if let Some(number) = token.strip_suffix("px") {
            let length = number
                .parse::<f32>()
                .map_err(|_| ParseError::new("invalid px length", self.pos))?;
            return Ok(Value::Length(length, Unit::Px));
        }
        Ok(Value::Keyword(token.to_ascii_lowercase()))
    }
}

fn valid_identifier_char(c: char) -> bool {
    c.is_ascii_alphanumeric() || c == '-' || c == '_'
}

fn parse_hex_color(hex: &str) -> Result<Color, String> {
    fn byte(pair: &str) -> Result<u8, String> {
        u8::from_str_radix(pair, 16).map_err(|_| format!("invalid hex color component {pair:?}"))
    }

    match hex.len() {
        3 | 4 => {
            let mut chars = hex.chars().map(|c| {
                c.to_digit(16)
                    .map(|digit| (digit * 17) as u8)
                    .ok_or_else(|| format!("invalid hex color digit {c:?}"))
            });
            let r = chars.next().transpose()?.ok_or("missing red component")?;
            let g = chars.next().transpose()?.ok_or("missing green component")?;
            let b = chars.next().transpose()?.ok_or("missing blue component")?;
            let a = if hex.len() == 4 {
                chars.next().transpose()?.ok_or("missing alpha component")?
            } else {
                255
            };
            Ok(Color::rgba(r, g, b, a))
        }
        6 | 8 => {
            let r = byte(&hex[0..2])?;
            let g = byte(&hex[2..4])?;
            let b = byte(&hex[4..6])?;
            let a = if hex.len() == 8 {
                byte(&hex[6..8])?
            } else {
                255
            };
            Ok(Color::rgba(r, g, b, a))
        }
        _ => Err("hex colors must use #rgb, #rgba, #rrggbb, or #rrggbbaa".to_string()),
    }
}

/// Parse a stylesheet in robinson's simplified CSS dialect: simple selectors,
/// keyword values, px lengths, and hex colors.
pub fn parse(source: &str) -> Result<Stylesheet, ParseError> {
    let mut parser = Parser {
        pos: 0,
        input: source,
    };
    let mut rules = Vec::new();
    loop {
        parser.consume_whitespace();
        if parser.eof() {
            break;
        }
        rules.push(parser.parse_rule()?);
    }
    Ok(Stylesheet { rules })
}
