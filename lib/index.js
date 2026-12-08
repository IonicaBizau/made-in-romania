"use strict";

const MAX_NAME_LENGTH = 20;

/**
 * anchor
 * Creates the anchor name of a section (e.g. `C#` -> `csharp`).
 *
 * @name anchor
 * @function
 * @param {String} name The section name.
 * @return {String} The anchor name.
 */
function anchor (name) {
    return name.toLowerCase()
               .replace(/#/g, "sharp")
               .replace(/\+/g, "p")
               .replace(/\s+/g, "-");
}

/**
 * heading
 * Creates the heading (with an anchor) of a section.
 *
 * @name heading
 * @function
 * @param {String} name The section name.
 * @return {String} The heading content.
 */
function heading (name) {
    // A trailing `#` would be stripped by the Markdown parsers (e.g. `C#`)
    let title = /#$/.test(name) ? `${name} #` : name;
    return `<a name="${anchor(name)}"></a> ${title}`;
}

function truncate (str, max) {
    return str.length > max ? `${str.substring(0, max)}…` : str;
}

/**
 * owner
 * Returns the owner of a project.
 *
 * @name owner
 * @function
 * @param {Object} project The project object (`{ repo: "owner/name" }`).
 * @return {String} The owner login.
 */
function owner (project) {
    return project.repo.split("/")[0];
}

/**
 * stats
 * Counts the projects and the distinct GitHub accounts owning them.
 *
 * @name stats
 * @function
 * @param {Array} projects The list of projects.
 * @return {Object} An object containing `projects` and `accounts` (numbers).
 */
function stats (projects) {
    return {
        projects: projects.length
      , accounts: new Set(projects.map(c => owner(c).toLowerCase())).size
    };
}

function plural (count, word) {
    return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function statsText (projects, accountWord) {
    let s = stats(projects);
    return `${plural(s.projects, "project")} by ${plural(s.accounts, accountWord)}`;
}

function nameCell (project) {
    let [login, name] = project.repo.split("/");
    return `[@${truncate(login, MAX_NAME_LENGTH)}](https://github.com/${login})/[**${truncate(name, MAX_NAME_LENGTH)}**](https://github.com/${project.repo})`;
}

function starsCell (project) {
    return `<img src="https://img.shields.io/github/stars/${project.repo}?color=black&label=%20">`;
}

function homepageCell (project) {
    return project.homepage ? `[:arrow_upper_right:](${project.homepage})` : "";
}

/**
 * split
 * Splits the data into language sections (containing the projects of
 * individual developers) and the projects owned by organizations.
 *
 * @name split
 * @function
 * @param {Object} data The data object (see `data/projects.json`).
 * @return {Object} An object containing `languages` (array of `{ name, projects }`)
 * and `organizations` (array of projects, having the `language` field set).
 */
function split (data) {
    let orgs = new Set((data.organizations || []).map(c => c.toLowerCase()))
      , isOrg = project => orgs.has(owner(project).toLowerCase())
      , organizations = []
      ;

    let languages = data.languages.map(lang => {
        lang.projects.filter(isOrg).forEach(c => {
            organizations.push(Object.assign({ language: lang.name }, c));
        });
        return {
            name: lang.name
          , projects: lang.projects.filter(c => !isOrg(c))
        };
    }).filter(c => c.projects.length);

    return { languages, organizations };
}

/**
 * render
 * Converts the projects data into a json2md-compatible array (used in
 * `blah.installation` to generate the README).
 *
 * @name render
 * @function
 * @param {Object} data The data object (see `data/projects.json`).
 * @return {Array} The json2md input.
 */
function render (data) {
    let { languages, organizations } = split(data)
      , contents = languages.map(c => `[${c.name}](#${anchor(c.name)}) (${statsText(c.projects, "developer")})`)
      , result = []
      ;

    if (organizations.length) {
        contents.push(`[Organizations](#${anchor("Organizations")}) (${statsText(organizations, "organization")})`);
    }

    result.push({ h2: "Contents" });
    result.push({ ul: contents });
    result.push({ p: "Want to add a project? Add it in [`data/projects.json`](/data/projects.json) (the README is generated from that file by running `npm run build`) and open a pull request." });

    languages.forEach(lang => {
        result.push({ h3: heading(lang.name) });
        result.push({ p: statsText(lang.projects, "developer") });
        result.push({
            table: {
                headers: [":star2:", "Name", "Description", "🌍"]
              , rows: lang.projects.map(c => [
                    starsCell(c)
                  , nameCell(c)
                  , c.description || ""
                  , homepageCell(c)
                ])
            }
        });
    });

    if (organizations.length) {
        result.push({ h3: heading("Organizations") });
        result.push({ p: `Projects owned by Romanian organizations: ${statsText(organizations, "organization")}.` });
        result.push({
            table: {
                headers: [":star2:", "Name", "Language", "Description", "🌍"]
              , rows: organizations.map(c => [
                    starsCell(c)
                  , nameCell(c)
                  , c.language
                  , c.description || ""
                  , homepageCell(c)
                ])
            }
        });
    }

    return result;
}

module.exports = {
    anchor
  , heading
  , owner
  , stats
  , split
  , render
};
