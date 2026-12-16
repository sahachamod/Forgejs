#!/usr/bin/env node
"use strict";

const { resolve } = require("path");
const entry = resolve(__dirname, "..", "dist", "index.js");

async function run() {
  await import(entry);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
