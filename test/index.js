"use strict";

const test = require("node:test")
    , assert = require("node:assert")
    , madeIn = require("../lib")
    , data = require("../data/projects.json")
    ;

test("anchors", () => {
    assert.strictEqual(madeIn.anchor("C#"), "csharp");
    assert.strictEqual(madeIn.anchor("C++"), "cpp");
    assert.strictEqual(madeIn.anchor("Objective-C"), "objective-c");
    assert.strictEqual(madeIn.anchor("Language agnostic"), "language-agnostic");
    assert.strictEqual(madeIn.heading("C#"), "<a name=\"csharp\"></a> C# #");
});

test("stats count distinct accounts", () => {
    assert.deepStrictEqual(madeIn.stats([
        { repo: "foo/a" }
      , { repo: "Foo/b" }
      , { repo: "bar/c" }
    ]), { projects: 3, accounts: 2 });
});

test("organization projects are listed separately", () => {
    const res = madeIn.split({
        organizations: ["Org"]
      , languages: [
            { name: "Go", projects: [{ repo: "org/x" }] }
          , { name: "Rust", projects: [{ repo: "dev/y" }, { repo: "org/z" }] }
        ]
    });
    assert.deepStrictEqual(res.languages, [{ name: "Rust", projects: [{ repo: "dev/y" }] }]);
    assert.deepStrictEqual(res.organizations, [
        { language: "Go", repo: "org/x" }
      , { language: "Rust", repo: "org/z" }
    ]);
});

test("render", () => {
    const res = madeIn.render({
        organizations: ["org"]
      , languages: [{
            name: "TypeScript"
          , projects: [
                { repo: "dev/y", description: "Desc", homepage: "https://example.com" }
              , { repo: "org/z" }
            ]
        }]
    });
    assert.deepStrictEqual(res[1].ul, [
        "[TypeScript](#typescript) (1 project by 1 developer)"
      , "[Organizations](#organizations) (1 project by 1 organization)"
    ]);
    const tables = res.filter(c => c.table);
    assert.deepStrictEqual(tables[0].table.rows, [[
        "<img src=\"https://img.shields.io/github/stars/dev/y?color=black&label=%20\">"
      , "[@dev](https://github.com/dev)/[**y**](https://github.com/dev/y)"
      , "Desc"
      , "[:arrow_upper_right:](https://example.com)"
    ]]);
    assert.strictEqual(tables[1].table.rows[0][2], "TypeScript");
});

test("data is valid", () => {
    assert.ok(Array.isArray(data.organizations));
    data.languages.forEach(lang => {
        // The same project may be listed in multiple languages, but only once per language
        const seen = new Set();
        assert.strictEqual(typeof lang.name, "string");
        lang.projects.forEach(c => {
            assert.match(c.repo, /^[\w.-]+\/[\w.-]+$/, `Invalid repo: ${c.repo}`);
            const key = c.repo.toLowerCase();
            assert.ok(!seen.has(key), `Duplicated project in ${lang.name}: ${c.repo}`);
            seen.add(key);
        });
    });
});
