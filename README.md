# Markdown JSON Diagram

Visualizes JSON code blocks in Markdown as beautiful diagrams. Perfect for documenting APIs and data structures.

## Features

- **Automatic Visualization**: Automatically converts `json` or `jsonc` code blocks in Markdown files into SVG diagrams.
- **Hierarchical Layout**: Visually represents nested objects and arrays with clear connecting arrows.
- **Theme Support**: Includes both Light and Dark theme support that matches your VS Code theme.
- **Type-Aware Styling**: Color-codes values based on their data type (strings, numbers, booleans, etc.).
- **Interactive Preview**: Works seamlessly with the VS Code Markdown Preview.

## Usage

Simply wrap your JSON data in a triple-backtick code block with the `json` or `jsonc` language identifier.

~~~markdown
# My Data

```json
{
  "project": "Markdown JSON Diagram",
  "features": ["Quick", "Visual", "Clean"],
  "settings": {
    "enabled": true,
    "version": 1.0
  }
}
```
~~~

Open the Markdown Preview (`Ctrl+Shift+V` or `Cmd+Shift+V` on macOS) to see the visualization.


## Example

~~~markdown
# Nested Objects

```json
{
  "user": {
    "id": 123,
    "name": "Jane Doe",
    "contact": {
      "email": "jane@example.com",
      "active": true
    }
  }
}
```
~~~

### Preview

![JSON Visualization Screenshot](images/screenshot.png)

## License

MIT
