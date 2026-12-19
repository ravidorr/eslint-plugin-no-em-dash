/**
 * @fileoverview Rule to disallow em dash (and optionally other dash) characters
 * in string literals, template literals, and optionally comments and JSX text
 * @author Raanan Avidor
 */

/**
 * Dash characters the rule knows about, keyed by the name used in the
 * `dashes` option.
 * @type {Record<string, { char: string, label: string }>}
 */
const DASHES = {
  em: { char: "\u2014", label: "Em dash" },
  en: { char: "\u2013", label: "En dash" },
  "horizontal-bar": { char: "\u2015", label: "Horizontal bar" },
  "two-em": { char: "\u2E3A", label: "Two-em dash" },
  "three-em": { char: "\u2E3B", label: "Three-em dash" },
  hyphen: { char: "\u2010", label: "Hyphen" },
  "non-breaking-hyphen": { char: "\u2011", label: "Non-breaking hyphen" },
  figure: { char: "\u2012", label: "Figure dash" },
  minus: { char: "\u2212", label: "Minus sign" },
  "small-em": { char: "\uFE58", label: "Small em dash" },
  "small-hyphen": { char: "\uFE63", label: "Small hyphen-minus" }
};

/**
 * Named groups that expand to several dash names.
 * @type {Record<string, string[]>}
 */
const GROUPS = {
  style: ["em", "en", "horizontal-bar", "two-em", "three-em"],
  lookalike: [
    "hyphen",
    "non-breaking-hyphen",
    "figure",
    "minus",
    "small-em",
    "small-hyphen"
  ],
  all: Object.keys(DASHES)
};

const DEFAULT_DASHES = ["em"];

/** Length of the comment delimiter (`//`, `/*` or `#!`) before `comment.value`. */
const COMMENT_DELIMITER_LENGTH = 2;

/**
 * Expand dash names and group names into a lookup from character to label.
 * @param {string[]} names - Entries from the `dashes` option
 * @returns {Map<string, string>} Map of dash character to its display label
 */
function buildDashMap(names) {
  const map = new Map();

  for (const name of names) {
    for (const dashName of GROUPS[name] ?? [name]) {
      const { char, label } = DASHES[dashName];
      map.set(char, label);
    }
  }

  return map;
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow em dash characters in string literals and template literals",
      recommended: false,
      url: "https://github.com/ravidorr/eslint-plugin-no-em-dash/blob/main/docs/rules/no-em-dash.md"
    },
    messages: {
      noEmDash: "Em dash character is not allowed in strings. Use a regular hyphen (-) instead.",
      noDash: "{{name}} ({{codePoint}}) is not allowed. Use a regular hyphen (-) instead."
    },
    defaultOptions: [
      { dashes: DEFAULT_DASHES, checkComments: false, checkJSXText: false }
    ],
    schema: [
      {
        type: "object",
        properties: {
          dashes: {
            description: "Dash characters or groups to report: names (em, en, minus, ...) or the groups style, lookalike and all",
            type: "array",
            items: { enum: [...Object.keys(DASHES), ...Object.keys(GROUPS)] },
            minItems: 1,
            uniqueItems: true
          },
          checkComments: {
            description: "Also report dashes inside comments",
            type: "boolean"
          },
          checkJSXText: {
            description: "Also report dashes inside JSX text",
            type: "boolean"
          }
        },
        additionalProperties: false
      }
    ]
  },

  create(context) {
    const { dashes, checkComments, checkJSXText } = {
      ...rule.meta.defaultOptions[0],
      ...context.options[0]
    };
    const dashMap = buildDashMap(dashes);
    const sourceCode = context.sourceCode ?? context.getSourceCode();

    const regex = new RegExp(
      `[${[...dashMap.keys()].join("")}]`,
      "g"
    );

    /**
     * Build the report descriptor for one matched character.
     * @param {string} char - The matched dash character
     * @param {boolean} inString - Whether the match is inside a string or template literal
     * @returns {{ messageId: string, data?: object }} Message part of the report
     */
    function describe(char, inString) {
      if (inString && char === DASHES.em.char) {
        return { messageId: "noEmDash" };
      }

      return {
        messageId: "noDash",
        data: {
          name: dashMap.get(char),
          codePoint: `U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`
        }
      };
    }

    /**
     * Report every matched dash in a string, against the whole node.
     * @param {import('eslint').Rule.Node} node - The AST node
     * @param {string} value - The string value to check
     */
    function checkString(node, value) {
      // Reset regex lastIndex before each use
      regex.lastIndex = 0;

      let match;
      while ((match = regex.exec(value)) !== null) {
        context.report({ node, ...describe(match[0], true) });
      }
    }

    /**
     * Report every matched dash in text, at its exact position.
     * @param {import('eslint').Rule.Node | import('estree').Comment} node - Node or comment holding the text
     * @param {string} value - The text to check
     * @param {number | null} startIndex - Source index where `value` begins, or null when unknown
     */
    function checkText(node, value, startIndex) {
      regex.lastIndex = 0;

      let match;
      while ((match = regex.exec(value)) !== null) {
        const report = describe(match[0], false);

        if (startIndex === null) {
          context.report({ node, ...report });
        } else {
          const index = startIndex + match.index;
          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(index),
              end: sourceCode.getLocFromIndex(index + match[0].length)
            },
            ...report
          });
        }
      }
    }

    const listeners = {
      Literal(node) {
        if (typeof node.value === "string") {
          checkString(node, node.value);
        }
      },

      TemplateElement(node) {
        checkString(node, node.value.raw);
      }
    };

    if (checkComments) {
      listeners.Program = function () {
        for (const comment of sourceCode.getAllComments()) {
          checkText(
            comment,
            comment.value,
            comment.range[0] + COMMENT_DELIMITER_LENGTH
          );
        }
      };
    }

    if (checkJSXText) {
      listeners.JSXText = function (node) {
        // `value` has entities decoded; positions are only exact when it matches the source text
        const exact = node.value === sourceCode.getText(node);
        checkText(node, node.value, exact ? node.range[0] : null);
      };
    }

    return listeners;
  }
};

export default rule;
