Setup in 3 steps (only needed when this pack is NOT already inside your plugin)
  1. Unzip this folder anywhere, for example into your home folder.
  2. Tell the skill where it is, once:
       node <skill folder>/tools/engine.mjs setup <this folder>
     (or simply tell Claude: "my Boris engines are in <this folder>").
  3. Type /redz-animation-kit and what you want, for example:
       /boris-3d make a 40 s 3D cartoon short about a cat that runs a bakery

What is inside
  host/            the page that loads an engine and a project
  engines/         one folder per style engine
  engine-skills/   how to write scenes for each engine
  samples/         a small project per engine that renders as it is
  library/         reusable modules and recorded pitfalls
  packs/           standalone style packs with their own renderers
  voice-tools/     optional local voice and word-timing scripts

Try one without Claude
  node <skill folder>/tools/engine.mjs new flat my-test
  node <skill folder>/tools/engine.mjs frame my-test --t 1.5
  node <skill folder>/tools/engine.mjs render my-test

Everything runs locally. Third-party licences: THIRD-PARTY-NOTICES.txt.
