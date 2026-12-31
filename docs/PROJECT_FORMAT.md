# Project format v1

A JSON object: version=1, title, subject, language, stages (ordered array). Each stage has a unique id, title, location, prompt, story, type, hints (0–3 strings), attempts (1–10), feedback. A new stage unlocks only after the previous one is solved.

| type | additional parameters |
|---|---|
| dialogue | none; continue after reading |
| discover | items: distinct strings; targets: nonempty subset of items |
| sequence | items: distinct strings in correct order |
| place | pairs: array of {item, zone}; unique items; zones may repeat |
| number | answer: finite number; tolerance: nonnegative finite number |

Examples are built into editor.js. Treat imported projects as untrusted text; no arbitrary script, external URL or HTML execution is supported. Exports contain the answers, so this is not an exam security system. Progress uses a local storage key derived from project content; edits reset the key. Private content remains outside this repository.

0.3 adds optional plot and ending strings, cast [{id,name,role}], chapters [{id,name,intro}], and stage.chapter / stage.speaker IDs. Only chapters containing missions play. Each stage has one speaker or narration. Ordering follows chapters, then stage order. Legacy projects are upgraded in memory. Previous gameplay progress is not migrated.

### Composite exercise (0.10)

A stage with `type: "compound"` has `exercise: {intro, order, parameters, questions, image?, caption?, mechanism?}`. See `compoundPhysicsExercise()` in `compound-editor.js` for a complete example. A parameter defines `id, label, values, unit`. Values are a semicolon-separated list, or an expression beginning with "=" that references earlier parameters. Questions define a stable ASCII `id`, title, prompt, type (number/setting/choice/text/open), answer (expression, choice, semicolon-separated text alternatives), points, attempts, depends, hints, rules and optional `follow, tolerance, relative, penalty, hintPenalty, unit, goal, difficulty, feedback, book, section, url, rubric, options, image, caption`. Dependencies must precede the question. Numeric formulas reference data or explicitly declared numeric prerequisites. A mechanism uses `{enabled,label,success,outputs:[{question,label}]}`. Results are carried into controls before activation. Progress uses seeded variants and a separate per-stage compound state; report version 0.10 adds the question breakdown while retaining legacy stage events.
