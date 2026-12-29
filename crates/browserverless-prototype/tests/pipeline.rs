use browserverless_prototype::css::{self, Selector, Unit, Value};
use browserverless_prototype::dom::{pretty_print, NodeType};
use browserverless_prototype::html;
use browserverless_prototype::renderer;
use browserverless_prototype::style::{style_tree, Display};

#[test]
fn parses_dom_elements_text_and_attributes() {
    let dom = html::parse(
        r#"<html><body><h1>Title</h1><div id="main" class="test"><p>Hello <em>world</em>!</p></div></body></html>"#,
    )
    .expect("parse html");

    let NodeType::Element(root) = &dom.node_type else {
        panic!("root should be an element");
    };
    assert_eq!(root.tag_name, "html");

    let printed = pretty_print(&dom);
    assert!(printed.contains("<html>"));
    assert!(printed.contains("<div class=\"test\" id=\"main\">"));
    assert!(printed.contains("#text(\"Hello\")"));
    assert!(printed.contains("<em>"));
}

#[test]
fn html_errors_include_mismatched_close_tags() {
    let error = html::parse("<div><span></div>").expect_err("must reject mismatched tags");
    assert!(error.message.contains("mismatched closing tag"));
    assert!(error.position > 0);
}

#[test]
fn parses_css_rules_values_and_specificity() {
    let stylesheet = css::parse(
        "h1, h2, h3 { margin: auto; color: #cc0000; }\n\
         div.note { margin-bottom: 20px; padding: 10px; }\n\
         #answer { display: none; }",
    )
    .expect("parse css");

    assert_eq!(stylesheet.rules.len(), 3);
    assert_eq!(stylesheet.rules[0].selectors.len(), 3);
    assert_eq!(
        stylesheet.rules[0].declarations[1].value,
        css::Value::ColorValue(css::Color::rgb(204, 0, 0))
    );
    assert_eq!(
        stylesheet.rules[1].declarations[0].value,
        css::Value::Length(20.0, Unit::Px)
    );

    let Selector::Simple(first) = &stylesheet.rules[0].selectors[0];
    assert_eq!(first.tag_name.as_deref(), Some("h1"));
    assert_eq!(stylesheet.rules[2].selectors[0].specificity(), (1, 0, 0));
}

#[test]
fn universal_and_class_selectors_match_in_the_style_tree() {
    let dom = html::parse(r#"<div id="main" class="note featured"><p>Hello</p></div>"#)
        .expect("parse html");
    let stylesheet = css::parse(
        "* { display: block; color: #111111; }\n\
         .note { color: #222222; }\n\
         #main { color: #333333; display: block; }",
    )
    .expect("parse css");
    let styled = style_tree(&dom, &stylesheet);

    assert_eq!(styled.display(), Display::Block);
    assert_eq!(
        styled.value("color"),
        Some(Value::ColorValue(css::Color::rgb(51, 51, 51)))
    );
}

#[test]
fn block_layout_solves_auto_width_and_centered_margins() {
    let html_source = r#"<div class="center"></div>"#;
    let css_source = ".center { display: block; width: 100px; height: 20px; margin-left: auto; margin-right: auto; background: #ff0000; }";
    let canvas = renderer::render(html_source, css_source, 300, 100).expect("render");

    assert_eq!(canvas.pixel_at(99, 0), Some(css::Color::WHITE));
    assert_eq!(canvas.pixel_at(100, 0), Some(css::Color::rgb(255, 0, 0)));
    assert_eq!(canvas.pixel_at(199, 0), Some(css::Color::rgb(255, 0, 0)));
    assert_eq!(canvas.pixel_at(200, 0), Some(css::Color::WHITE));
}

#[test]
fn renders_the_robinson_rainbow_rectangles() {
    let html_source = r#"
        <div class="a">
          <div class="b">
            <div class="c">
              <div class="d">
                <div class="e">
                  <div class="f">
                    <div class="g">
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
    "#;
    let css_source = r#"
        * { display: block; padding: 12px; }
        .a { background: #ff0000; }
        .b { background: #ffa500; }
        .c { background: #ffff00; }
        .d { background: #008000; }
        .e { background: #0000ff; }
        .f { background: #4b0082; }
        .g { background: #800080; }
    "#;

    let canvas = renderer::render(html_source, css_source, 240, 240).expect("render");
    assert_eq!(canvas.pixel_at(0, 0), Some(css::Color::rgb(255, 0, 0)));
    assert_eq!(canvas.pixel_at(20, 20), Some(css::Color::rgb(255, 165, 0)));
    assert_eq!(canvas.pixel_at(30, 30), Some(css::Color::rgb(255, 255, 0)));
    assert_eq!(canvas.pixel_at(40, 40), Some(css::Color::rgb(0, 128, 0)));
    assert_eq!(canvas.pixel_at(75, 75), Some(css::Color::rgb(128, 0, 128)));
    assert_eq!(canvas.pixel_at(200, 200), Some(css::Color::WHITE));
}

#[test]
fn saves_png_output() {
    let canvas = renderer::render(
        r#"<div class="a"></div>"#,
        ".a { display: block; height: 20px; background: #ff0000; }",
        40,
        40,
    )
    .expect("render");
    let path = std::env::temp_dir().join(format!(
        "browserverless-prototype-test-{}-{}.png",
        std::process::id(),
        "save"
    ));

    renderer::save_png(&canvas, &path).expect("save png");
    let bytes = std::fs::read(&path).expect("read png");
    assert_eq!(&bytes[..8], b"\x89PNG\r\n\x1a\n");
    let _ = std::fs::remove_file(path);
}
