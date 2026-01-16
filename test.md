
# JSON Visualization Test

types
```json
{
  "boolean_true": true,
  "boolean_false": false,
  "null_value": null,
  "number_int": 123,
  "number_float": 123.456,
  "long_string": "This is a very long string to see how it fits in the cell width of 80 pixels.",
  "escaped_chars": "Value with , \" and \n newline"
}
```

nested
```json
{
  "level1": {
    "level2": {
      "level3": {
        "key": "Deeply nested value"
      },
      "sibling": "I am here"
    }
  },
  "root_sibling": "Top level"
}
```

many items
```json
{
    "parent1": {
        "c1":{},
        "c2":{},
        "c3":{},
        "c4":{}

    },
    "parent2": {
        "c5":{},
        "c6":{},
        "c7":{},
        "c8":{},
        "c9":{},
        "c10":{}    
    }
}
```

complex
```json
{
  "user": {
    "id": 101,
    "profile": {
      "name": "Jane Doe",
      "roles": ["admin", "editor"]
    },
    "settings": {
      "notifications": {
        "email": true,
        "slack": false
      },
      "theme": "dark"
    }
  },
  "metadata": {
    "created_at": "2024-01-12T00:00:00Z",
    "tags": ["testing", "json", "svg"]
  }
}
```

arrays
```json
{
  "primitive_array": [1, 2, 3, "four"],
  "object_array": [
    { "id": 1, "val": "A" },
    { "id": 2, "val": "B" }
  ],
  "mixed_array": [
    "string",
    { "key": "in_array" },
    42
  ]
}
```