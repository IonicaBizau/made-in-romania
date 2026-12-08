## Documentation

You can see below the API reference of this module.

### `anchor(name)` <sup><small><kbd>function</kbd></small></sup>

Creates the anchor name of a section (e.g. `C#` -> `csharp`).

#### Params
- **String** `name`: The section name.

#### Return
- **String** The anchor name.

### `heading(name)` <sup><small><kbd>function</kbd></small></sup>

Creates the heading (with an anchor) of a section.

#### Params
- **String** `name`: The section name.

#### Return
- **String** The heading content.

### `owner(project)` <sup><small><kbd>function</kbd></small></sup>

Returns the owner of a project.

#### Params
- **Object** `project`: The project object (`{ repo: "owner/name" }`).

#### Return
- **String** The owner login.

### `stats(projects)` <sup><small><kbd>function</kbd></small></sup>

Counts the projects and the distinct GitHub accounts owning them.

#### Params
- **Array** `projects`: The list of projects.

#### Return
- **Object** An object containing `projects` and `accounts` (numbers).

### `split(data)` <sup><small><kbd>function</kbd></small></sup>

Splits the data into language sections (containing the projects of individual developers) and the projects owned by organizations.

#### Params
- **Object** `data`: The data object (see `data/projects.json`).

#### Return
- **Object** An object containing `languages` (array of `{ name, projects }`) and `organizations` (array of projects, having the `language` field set).

### `render(data)` <sup><small><kbd>function</kbd></small></sup>

Converts the projects data into a json2md-compatible array (used in `blah.installation` to generate the README).

#### Params
- **Object** `data`: The data object (see `data/projects.json`).

#### Return
- **Array** The json2md input.

