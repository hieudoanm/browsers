# Security policy

## Supported versions

The `master` branch is supported. Security fixes are applied to the default branch; there are no long-term support release lines.

## Reporting a vulnerability

Do not disclose security vulnerabilities in public GitHub issues.

Please report privately through GitHub's private security advisory workflow for
this repository when available, or contact the maintainer through the channels
listed on <https://github.com/hieudoanm>.

Include reproduction steps, affected versions or commits, platform details, and
any relevant logs with secrets and personal data removed.

## Security posture

This is an educational browser engine:

- **it is not a production browser** — do not use it to browse the hostile
  open web with expectations of memory-safety isolation or sandboxing;
- HTML/CSS/JS parsing of untrusted input is the central exposure; parsers
  must never panic or exhibit undefined behavior on adversarial input;
- network fetching exists for local/trusted content experimentation.

## Sensitive areas

Extra review is required for changes involving:

- tokenizer/parser handling of untrusted markup and stylesheets;
- any JavaScript execution or DOM API exposed to page content;
- networking and URL handling;
- image/media decoding;
- unsafe Rust blocks.
