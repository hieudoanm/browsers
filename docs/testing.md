# 26. Testing Strategy

Testing is a first-class engineering requirement.

Use:

1. unit tests
2. integration tests
3. rendering tests
4. headless tests
5. browser lifecycle tests
6. server API tests
7. regression tests
8. Web Platform Tests where practical

---

# 27. Rendering Golden Tests

Store fixtures as:

```text
crates/browserverless-cli/tests/fixtures/rendering/
├── basic/
│   ├── page.html
│   └── expected.png
│
├── css/
│   ├── box-model.html
│   └── expected.png
│
├── text/
│   ├── wrapping.html
│   └── expected.png
│
└── images/
    ├── image.html
    └── expected.png
```

Tests should verify:

- page loads
- rendering completes
- screenshot exists
- dimensions are correct
- pixels are acceptably close to the baseline

Use a defined image-difference threshold rather than exact equality when
platform rendering makes exact equality unrealistic.

---

# 28. Deterministic Headless Rendering

The headless test environment should control:

- viewport size
- device scale factor
- fonts
- timezone
- locale
- random seeds where possible
- current time where possible
- network dependencies
- animations
- external resource availability

Do not use live websites as the primary rendering test suite.

Use local fixtures.

---

# 29. Web Platform Tests

Do not attempt to implement a custom browser compatibility suite.

Leverage:

- Servo's existing tests
- Web Platform Tests
- HTML parsing tests
- CSS tests
- relevant upstream Servo tests

When a Servo feature already works, do not reimplement it.

When the application wrapper causes a failure, add an application-level
regression test.

---

# 30. Test Fixtures

Prefer tiny fixtures.

Good:

```html
<div class="box">Hello</div>
```

Bad:

```text
entire production website saved into repository
```

Every regression should have the smallest useful reproduction.

---

# 31. Offline Tests

The majority of tests should work without the public internet.

Use:

- local HTML
- local CSS
- local JS
- local images
- local fonts
- local HTTP test servers

Do not make CI depend on example.com.

---

# 32. Server Tests

Test:

```text
POST /render
GET /health
GET /version
```

At minimum.

Test:

- valid URL
- invalid URL
- timeout
- unreachable host
- HTTP error
- redirect
- large page
- JavaScript page
- concurrent requests
- request cancellation
- malformed request
- oversized viewport
- resource cleanup

---
