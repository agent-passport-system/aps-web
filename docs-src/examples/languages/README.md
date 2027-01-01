# One run across the four SDKs

These programs check records that the TypeScript SDK signed with the Go, Rust and Python SDKs. The results are in the table on https://agent-passport.org/docs/languages/.

```bash
cd ../governed-action && npm install && node language-artifacts.mjs /tmp/artifacts.json
cd ../languages/go && go run . /tmp/artifacts.json
cd ../rust && cargo run --quiet -- /tmp/artifacts.json
cd .. && python check.py /tmp/artifacts.json
```

The Python program needs `pip install agent-passport-system==5.0.3`. Each line of output shows the result for the genuine record and for an altered copy.

The releases checked were agent-passport-system 10.0.5 on npm, agent-passport-system 5.0.3 on PyPI, agent-passport-go v0.8.0 and agent-passport-system 0.3.2 on crates.io. `npm run check` doesn't run these programs, so run them again when one of the releases changes.
