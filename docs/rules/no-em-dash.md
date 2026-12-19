# no-em-dash

Disallow em dash characters in string literals and template literals. Optionally covers other dashes, comments and JSX text.

## Rule Details

By default, this rule reports an error when em dash characters (U+2014) are found in string literals or template literals. See [Options](#options) to also report other dashes, comments and JSX text.

## Why Use This Rule?

- **Consistency**: Em dashes are often inserted by auto-correct in editors and word processors
- **Portability**: They can cause issues in environments expecting ASCII
- **Maintainability**: Regular hyphens are easier to type and more universally supported
- **Copy-paste issues**: Em dashes from external sources can introduce subtle bugs

## Examples

### Incorrect

```js
// Em dash inserted by auto-correct
const message = "Hello — world";

// Em dash in template literal
const greeting = `Welcome — friend`;
```

### Correct

```js
// Use regular hyphen
const message = "Hello - world";

// Or use double hyphen for emphasis
const message = "Hello -- world";
```

## What is an Em Dash?

- **Character**: — (long dash)
- **Unicode**: U+2014
- **Common sources**:
  - macOS: Option + Shift + Hyphen
  - Auto-correct in word processors
  - Copy-paste from websites or documents

**Not to confuse with:**
- Hyphen: `-` (U+002D) - the regular dash on your keyboard
- En dash: `–` (U+2013) - slightly shorter than em dash. Reportable through the `dashes` option, see [Options](#options)

## Options

By default the rule only reports em dashes (U+2014) in string literals and template literals. Everything below is opt-in.

```json
{
  "rules": {
    "no-em-dash/no-em-dash": ["error", {
      "dashes": ["em", "en", "minus"],
      "checkComments": true,
      "checkJSXText": true
    }]
  }
}
```

### `dashes`

Array of dash names or groups to report. Default: `["em"]`.

| Name | Character | Code point |
|---|---|---|
| `em` | em dash | U+2014 |
| `en` | en dash | U+2013 |
| `horizontal-bar` | horizontal bar | U+2015 |
| `two-em` | two-em dash | U+2E3A |
| `three-em` | three-em dash | U+2E3B |
| `hyphen` | hyphen | U+2010 |
| `non-breaking-hyphen` | non-breaking hyphen | U+2011 |
| `figure` | figure dash | U+2012 |
| `minus` | minus sign | U+2212 |
| `small-em` | small em dash | U+FE58 |
| `small-hyphen` | small hyphen-minus | U+FE63 |

Groups:

- `style`: `em`, `en`, `horizontal-bar`, `two-em`, `three-em`
- `lookalike`: `hyphen`, `non-breaking-hyphen`, `figure`, `minus`, `small-em`, `small-hyphen`. These look like a hyphen or a dash but are different characters, so they break CLI flags, regexes and string comparisons.
- `all`: every dash above

The ordinary hyphen-minus (U+002D) is never reported. For every dash except the em dash, a character written as an escape sequence (for example `"\u2212"`) is allowed, since the escape is visible in the source. The em dash keeps its original behavior: in string literals it is reported even when written as an escape (`"\u2014"`), while in template literals the raw text is checked, so any escape is allowed. There is no autofix, because the right replacement depends on context (for example, a minus sign or an en dash in a range may need to stay).

### `checkComments`

When `true`, also reports the selected dashes inside comments (line, block, shebang and HTML-like). Default: `false`.

### `checkJSXText`

When `true`, also reports the selected dashes in JSX text between tags, such as `<p>a - b</p>`. Default: `false`. JSX attribute strings are string literals and are always checked. When the text node contains an ampersand (for example an HTML entity such as `&amp;` or `&mdash;`), reports point at the whole text node instead of the exact character. HTML entities inside JSX attribute strings are not decoded, so only dashes typed in the source are reported there.

## When Not To Use It

You might want to disable this rule if:

- Your project specifically requires em dashes for typography
- You're working on content that needs typographically correct punctuation

To disable for a specific line:

```js
// eslint-disable-next-line no-em-dash/no-em-dash
const quote = "To be - or not to be";
```

## Related Rules

- [no-irregular-whitespace](https://eslint.org/docs/rules/no-irregular-whitespace) - Disallow irregular whitespace characters
