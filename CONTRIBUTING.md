# Contributing to Anabasis Atlas

Use [GitHub Issues](https://github.com/anaba5is/anabasis-visualizer/issues/new/choose) to report a bug, historical correction, or attribution error. Include the atlas URL with its bookmark when available. For a bug, include the steps to reproduce it, the browser and device, and the expected behavior. For a correction, cite the passage, dataset, object record, or study that supports it.

## Run the atlas and its tests

Use Python 3 to serve the site and Node.js 22 to run the tests. Run these commands in separate terminals from the repository root.

```sh
python3 -m http.server 8041 --bind 127.0.0.1
node --test tests/*.test.mjs
```

Open the local atlas at [127.0.0.1:8041](http://127.0.0.1:8041/). The [development guide](docs/development.md) describes the modules and browser checks.

## Open a pull request

Keep the change focused and link the issue if one exists. For interface changes, follow the browser checklist and report which browser and viewport sizes you verified. For historical changes, update the relevant citation and document uncertainty about disputed places, dates, or borders. Use authentic photographs, scans, or human-made artwork. Credit the creator and link the source and terms for the specific copy. Record edits such as resizing and identify later depictions in the caption. See the [historical sources and map notes](historical-sources.md) for existing data and image credits.
