/**
 * @fileoverview Tests for no-em-dash rule
 * @author Raanan Avidor
 */

import { Linter, RuleTester } from "eslint";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import rule from "../lib/rules/no-em-dash.js";
import plugin from "../lib/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(
  readFileSync(join(__dirname, "..", "package.json"), "utf8")
);

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2020
  }
});

ruleTester.run("no-em-dash", rule, {
  valid: [
    // Regular strings without em dashes
    {
      code: 'const message = "Hello, world!";'
    },
    {
      code: "const message = 'Hello, world!';"
    },
    {
      code: "const message = `Hello, world!`;"
    },

    // Strings with regular hyphens (should be allowed)
    {
      code: 'const text = "well-known";'
    },
    {
      code: 'const text = "self-aware";'
    },

    // Strings with en dashes (U+2013) - different from em dash
    {
      code: 'const range = "pages 1\u20135";'
    },

    // Empty strings
    {
      code: 'const empty = "";'
    },
    {
      code: "const empty = ``;"
    },

    // Template literals with expressions (no em dashes)
    {
      code: "const msg = `Hello ${name}!`;"
    },

    // Multiline strings without em dashes
    {
      code: "const text = `Line 1\nLine 2\nLine 3`;"
    },

    // Non-string literals
    {
      code: "const num = 42;"
    },
    {
      code: "const bool = true;"
    }
  ],

  invalid: [
    // Simple em dash in double quotes
    {
      code: 'const text = "hello \u2014 world";',
      errors: [{ messageId: "noEmDash" }]
    },

    // Em dash in single quotes
    {
      code: "const text = 'hello \u2014 world';",
      errors: [{ messageId: "noEmDash" }]
    },

    // Em dash in template literal
    {
      code: "const text = `hello \u2014 world`;",
      errors: [{ messageId: "noEmDash" }]
    },

    // Multiple em dashes in one string
    {
      code: 'const text = "one \u2014 two \u2014 three";',
      errors: [
        { messageId: "noEmDash" },
        { messageId: "noEmDash" }
      ]
    },

    // Em dash at start of string
    {
      code: 'const text = "\u2014 starting with em dash";',
      errors: [{ messageId: "noEmDash" }]
    },

    // Em dash at end of string
    {
      code: 'const text = "ending with em dash \u2014";',
      errors: [{ messageId: "noEmDash" }]
    },

    // Template literal with expression and em dash
    {
      code: "const msg = `Hello ${name} \u2014 welcome!`;",
      errors: [{ messageId: "noEmDash" }]
    },

    // Multiline template with em dash
    {
      code: "const text = `Line 1\n\u2014 Line 2\nLine 3`;",
      errors: [{ messageId: "noEmDash" }]
    }
  ]
});

const jsxTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2020,
    sourceType: "module",
    parserOptions: { ecmaFeatures: { jsx: true } }
  }
});

ruleTester.run("no-em-dash (dashes option)", rule, {
  valid: [
    // Default stays em dash only: other dashes are allowed
    { code: 'const a = "\u2013 \u2212 \u2010";' },
    // Explicit em only
    { code: 'const a = "\u2013";', options: [{ dashes: ["em"] }] },
    // En selected: em is not flagged
    { code: 'const a = "\u2014";', options: [{ dashes: ["en"] }] },
    // Group "style" does not include lookalikes
    { code: 'const a = "\u2212";', options: [{ dashes: ["style"] }] },
    // Group "lookalike" does not include style dashes
    { code: 'const a = "\u2014 \u2013";', options: [{ dashes: ["lookalike"] }] },
    // Hyphen-minus is never flagged
    { code: 'const a = "a-b";', options: [{ dashes: ["all"] }] },
    // An explicit escape is visible in the source, so non-em dashes written that way are allowed
    { code: 'const a = "\\u2212 \\u2013";', options: [{ dashes: ["all"] }] },
    { code: "const a = `\\u2212`;", options: [{ dashes: ["all"] }] }
  ],
  invalid: [
    {
      code: 'const a = "pages 1\u20135";',
      options: [{ dashes: ["en"] }],
      errors: [{ messageId: "noDash", data: { name: "En dash", codePoint: "U+2013" } }]
    },
    {
      code: 'const a = "\u2212 5";',
      options: [{ dashes: ["minus"] }],
      errors: [{ messageId: "noDash", data: { name: "Minus sign", codePoint: "U+2212" } }]
    },
    // Em dash written as an escape in a string literal is still reported (unchanged behavior)
    {
      code: 'const a = "\\u2014";',
      errors: [{ messageId: "noEmDash" }]
    },
    // Em dash in a string still uses the original message
    {
      code: 'const a = "\u2014 \u2013";',
      options: [{ dashes: ["em", "en"] }],
      errors: [{ messageId: "noEmDash" }, { messageId: "noDash" }]
    },
    // Template literals
    {
      code: "const a = `x \u2011 y`;",
      options: [{ dashes: ["non-breaking-hyphen"] }],
      errors: [{ messageId: "noDash", data: { name: "Non-breaking hyphen", codePoint: "U+2011" } }]
    },
    // Groups
    {
      code: 'const a = "\u2014 \u2013 \u2015 \u2E3A \u2E3B";',
      options: [{ dashes: ["style"] }],
      errors: [
        { messageId: "noEmDash" },
        { messageId: "noDash" },
        { messageId: "noDash" },
        { messageId: "noDash" },
        { messageId: "noDash" }
      ]
    },
    {
      code: 'const a = "\u2010 \u2011 \u2012 \u2212 \uFE58 \uFE63";',
      options: [{ dashes: ["lookalike"] }],
      errors: Array(6).fill({ messageId: "noDash" })
    },
    {
      code: 'const a = "\u2014 \u2013 \u2212 \uFE63";',
      options: [{ dashes: ["all"] }],
      errors: [
        { messageId: "noEmDash" },
        { messageId: "noDash" },
        { messageId: "noDash" },
        { messageId: "noDash" }
      ]
    }
  ]
});

ruleTester.run("no-em-dash (checkComments option)", rule, {
  valid: [
    // Off by default
    { code: "// a \u2014 b\nconst a = 1;" },
    { code: "/* a \u2014 b */\nconst a = 1;" },
    { code: "// a \u2014 b", options: [{ checkComments: false }] },
    // On, but no matching dash
    { code: "// a - b \u2013 c", options: [{ checkComments: true }] }
  ],
  invalid: [
    {
      code: "// a \u2014 b",
      options: [{ checkComments: true }],
      errors: [{
        messageId: "noDash",
        data: { name: "Em dash", codePoint: "U+2014" },
        line: 1,
        column: 6,
        endColumn: 7
      }]
    },
    {
      code: "const a = 1;\n/* one\n two \u2014 three */",
      options: [{ checkComments: true }],
      errors: [{ messageId: "noDash", line: 3, column: 6, endColumn: 7 }]
    },
    // Several matches in one comment are reported separately
    {
      code: "// \u2014 \u2013",
      options: [{ checkComments: true, dashes: ["em", "en"] }],
      errors: [
        { messageId: "noDash", column: 4 },
        { messageId: "noDash", column: 6 }
      ]
    },
    // Comments and strings are both checked
    {
      code: 'const a = "\u2014"; // \u2014',
      options: [{ checkComments: true }],
      errors: [{ messageId: "noEmDash" }, { messageId: "noDash" }]
    },
    // Windows line endings do not shift positions
    {
      code: "const a = 1;\r\n// a \u2014 b\r\nconst b = 2;",
      options: [{ checkComments: true }],
      errors: [{ messageId: "noDash", line: 2, column: 6, endColumn: 7 }]
    },
    // Shebang comment
    {
      code: "#!/usr/bin/env node \u2014\nconst a = 1;",
      options: [{ checkComments: true }],
      errors: [{ messageId: "noDash", line: 1, column: 21, endColumn: 22 }]
    },
    // HTML-like comments have longer delimiters
    {
      code: "<!-- a \u2014 b",
      languageOptions: { sourceType: "script" },
      options: [{ checkComments: true }],
      errors: [{ messageId: "noDash", line: 1, column: 8, endColumn: 9 }]
    }
  ]
});

jsxTester.run("no-em-dash (checkJSXText option)", rule, {
  valid: [
    // Off by default
    { code: "const a = <p>a \u2014 b</p>;" },
    { code: "const a = <p>a \u2014 b</p>;", options: [{ checkJSXText: false }] },
    // On, but no matching dash
    { code: "const a = <p>a - b \u2013 c</p>;", options: [{ checkJSXText: true }] },
    // Attribute strings are plain literals: still governed by the default
    { code: 'const a = <p title="a \u2013 b" />;' }
  ],
  invalid: [
    {
      code: "const a = <p>a \u2014 b</p>;",
      options: [{ checkJSXText: true }],
      errors: [{
        messageId: "noDash",
        data: { name: "Em dash", codePoint: "U+2014" },
        line: 1,
        column: 16,
        endColumn: 17
      }]
    },
    {
      code: "const a = (\n  <p>\n    one \u2013 two\n  </p>\n);",
      options: [{ checkJSXText: true, dashes: ["en"] }],
      errors: [{ messageId: "noDash", line: 3, column: 9 }]
    },
    // Entities are decoded, so the report falls back to the whole text node
    {
      code: "const a = <p>a &mdash; b</p>;",
      options: [{ checkJSXText: true }],
      errors: [{ messageId: "noDash", line: 1, column: 14 }]
    },
    // Attribute strings are still checked as literals
    {
      code: 'const a = <p title="a \u2014 b" />;',
      errors: [{ messageId: "noEmDash" }]
    }
  ]
});

const DASH_TABLE = [
  ["em", "\u2014", "Em dash", "U+2014"],
  ["en", "\u2013", "En dash", "U+2013"],
  ["horizontal-bar", "\u2015", "Horizontal bar", "U+2015"],
  ["two-em", "\u2E3A", "Two-em dash", "U+2E3A"],
  ["three-em", "\u2E3B", "Three-em dash", "U+2E3B"],
  ["hyphen", "\u2010", "Hyphen", "U+2010"],
  ["non-breaking-hyphen", "\u2011", "Non-breaking hyphen", "U+2011"],
  ["figure", "\u2012", "Figure dash", "U+2012"],
  ["minus", "\u2212", "Minus sign", "U+2212"],
  ["small-em", "\uFE58", "Small em dash", "U+FE58"],
  ["small-hyphen", "\uFE63", "Small hyphen-minus", "U+FE63"]
];

// Each name selects exactly its own character, reported with its own label and code point
const perDashValid = [];
const perDashInvalid = [];
for (const [name, char, label, codePoint] of DASH_TABLE) {
  for (const [otherName, otherChar] of DASH_TABLE) {
    if (otherName !== name) {
      perDashValid.push({ code: `const a = "${otherChar}";`, options: [{ dashes: [name] }] });
    }
  }
  perDashInvalid.push({
    code: `const a = "${char}";`,
    options: [{ dashes: [name] }],
    errors: [
      name === "em"
        ? { messageId: "noEmDash" }
        : { messageId: "noDash", data: { name: label, codePoint } }
    ]
  });
}

ruleTester.run("no-em-dash (per-dash table)", rule, {
  valid: perDashValid,
  invalid: perDashInvalid
});

ruleTester.run("no-em-dash (option interactions)", rule, {
  valid: [
    // An escape written next to nothing literal is allowed for non-em dashes
    { code: "const a = `\\u2014`;" },
    // Selecting dashes does not switch on comments or JSX text
    { code: "// \u2013", options: [{ dashes: ["en"] }] },
    // Empty options object behaves like the default
    { code: "// \u2014\nconst a = 1;", options: [{}] },
    // Comments honor the selected set: em is not selected here
    { code: "// \u2014", options: [{ checkComments: true, dashes: ["en"] }] }
  ],
  invalid: [
    // Empty options object still reports em dashes in strings
    { code: 'const a = "\u2014";', options: [{}], errors: [{ messageId: "noEmDash" }] },
    // Overlapping names and groups report each character once
    {
      code: 'const a = "\u2014 \u2013";',
      options: [{ dashes: ["style", "em", "en", "all"] }],
      errors: [{ messageId: "noEmDash" }, { messageId: "noDash" }]
    },
    // "all" equals "style" plus "lookalike": eleven distinct characters, eleven errors
    {
      code: `const a = "${DASH_TABLE.map(([, char]) => char).join(" ")}";`,
      options: [{ dashes: ["style", "lookalike"] }],
      errors: Array(11).fill(null).map((_, i) => (i === 0 ? { messageId: "noEmDash" } : { messageId: "noDash" }))
    },
    // A literal dash next to an escaped one: only the literal is reported for non-em dashes
    {
      code: 'const a = "\u2013 \\u2013";',
      options: [{ dashes: ["en"] }],
      errors: [{ messageId: "noDash" }]
    },
    // Em dash literal plus escape in a string: both are reported once each
    {
      code: 'const a = "\u2014 \\u2014";',
      errors: [{ messageId: "noEmDash" }, { messageId: "noEmDash" }]
    },
    {
      code: 'const a = "\u2014 \\u2014 \u2013";',
      options: [{ dashes: ["all"] }],
      errors: [{ messageId: "noEmDash" }, { messageId: "noEmDash" }, { messageId: "noDash" }]
    }
  ]
});

ruleTester.run("no-em-dash (more comment positions)", rule, {
  valid: [],
  invalid: [
    // Dash at the very start of the comment value
    {
      code: "//\u2014",
      options: [{ checkComments: true }],
      errors: [{ messageId: "noDash", line: 1, column: 3, endColumn: 4 }]
    },
    // JSDoc-style comment
    {
      code: "/** a \u2014 b */",
      options: [{ checkComments: true }],
      errors: [{ messageId: "noDash", line: 1, column: 7, endColumn: 8 }]
    },
    // CRLF inside a block comment
    {
      code: "/* one\r\n two \u2014 three */",
      options: [{ checkComments: true }],
      errors: [{ messageId: "noDash", line: 2, column: 6, endColumn: 7 }]
    },
    // HTML-like close comment has a 3 character delimiter
    {
      code: "--> a \u2014 b",
      languageOptions: { sourceType: "script" },
      options: [{ checkComments: true }],
      errors: [{ messageId: "noDash", line: 1, column: 7, endColumn: 8 }]
    }
  ]
});

jsxTester.run("no-em-dash (more JSX text)", rule, {
  valid: [
    // A decoded entity that is not a selected dash stays valid
    { code: "const a = <p>a &ndash; b</p>;", options: [{ checkJSXText: true }] },
    // Comment inside a JSX expression is only checked with checkComments
    { code: "const a = <p>{/* \u2014 */}</p>;", options: [{ checkJSXText: true }] }
  ],
  invalid: [
    // Several dashes in one text node are each reported at their own position
    {
      code: "const a = <p>a \u2014 b \u2014 c</p>;",
      options: [{ checkJSXText: true }],
      errors: [
        { messageId: "noDash", line: 1, column: 16, endColumn: 17 },
        { messageId: "noDash", line: 1, column: 20, endColumn: 21 }
      ]
    },
    // CRLF in JSX text keeps positions exact
    {
      code: "const a = (\r\n  <p>\r\n    one \u2013 two\r\n  </p>\r\n);",
      options: [{ checkJSXText: true, dashes: ["en"] }],
      errors: [{ messageId: "noDash", line: 3, column: 9 }]
    },
    // Entity fallback: report spans the whole text node, one error per dash
    {
      code: "const a = <p>&amp; \u2014 \u2014</p>;",
      options: [{ checkJSXText: true }],
      errors: [
        { messageId: "noDash", line: 1, column: 14, endColumn: 23 },
        { messageId: "noDash", line: 1, column: 14, endColumn: 23 }
      ]
    },
    // Numeric entity decodes to an em dash
    {
      code: "const a = <p>a &#8212; b</p>;",
      options: [{ checkJSXText: true }],
      errors: [{ messageId: "noDash", line: 1, column: 14 }]
    },
    // Comments inside JSX expression containers are comments
    {
      code: "const a = <p>{/* \u2014 */}</p>;",
      options: [{ checkComments: true }],
      errors: [{ messageId: "noDash", line: 1, column: 18 }]
    }
  ]
});

describe("Rule schema", () => {
  const lint = (ruleOptions, code = "const a = 1;") =>
    new Linter().verify(code, {
      plugins: { x: { rules: { r: rule } } },
      rules: { "x/r": ["error", ...ruleOptions] }
    });

  test.each([
    ["unknown dash name", { dashes: ["nope"] }],
    ["unknown option", { other: true }],
    ["empty dashes", { dashes: [] }],
    ["duplicate dashes", { dashes: ["em", "em"] }],
    ["dashes of the wrong type", { dashes: "em" }],
    ["non-boolean checkComments", { checkComments: "yes" }],
    ["non-boolean checkJSXText", { checkJSXText: 1 }]
  ])("rejects %s", (_label, options) => {
    expect(() => lint([options])).toThrow();
  });

  test("accepts a valid configuration and applies it", () => {
    const messages = lint(
      [{ dashes: ["en", "lookalike"], checkComments: true, checkJSXText: true }],
      "// a \u2013 b\nconst a = \"\u2212\";"
    );

    expect(messages.map((message) => message.messageId)).toEqual(["noDash", "noDash"]);
  });
});

// Additional test to verify the plugin exports
describe("Plugin exports", () => {
  test("exports meta information synced with package.json", () => {
    expect(plugin.meta.name).toBe(pkg.name);
    expect(plugin.meta.version).toBe(pkg.version);
    expect(plugin.meta.namespace).toBe("no-em-dash");
  });

  test("exports the no-em-dash rule", () => {
    expect(plugin.rules["no-em-dash"]).toBeDefined();
    expect(plugin.rules["no-em-dash"].meta).toBeDefined();
    expect(plugin.rules["no-em-dash"].create).toBeDefined();
  });

  test("exports recommended config for legacy format", () => {
    expect(plugin.configs.recommended).toBeDefined();
    expect(plugin.configs.recommended.plugins).toContain("no-em-dash");
    expect(plugin.configs.recommended.rules["no-em-dash/no-em-dash"]).toBe("error");
  });

  test("exports flat/recommended config for ESLint 9.x", () => {
    expect(plugin.configs["flat/recommended"]).toBeDefined();
    expect(plugin.configs["flat/recommended"].plugins["no-em-dash"]).toBe(plugin);
    expect(plugin.configs["flat/recommended"].rules["no-em-dash/no-em-dash"]).toBe("error");
  });

  test("exports flat as alias to flat/recommended", () => {
    expect(plugin.configs.flat).toBe(plugin.configs["flat/recommended"]);
  });

  test("exports recommended-flat as alias to flat/recommended", () => {
    expect(plugin.configs["recommended-flat"]).toBe(plugin.configs["flat/recommended"]);
  });
});
