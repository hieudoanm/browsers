use std::fs;
use std::io;
use std::path::Path;

/// Load a local text input. Like robinson, this prototype intentionally has no
/// HTTP client or network stack.
pub fn read_text_file(path: impl AsRef<Path>) -> io::Result<String> {
    fs::read_to_string(path)
}
