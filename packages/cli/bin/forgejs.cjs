#!/usr/bin/env node
"use strict";

const { resolve } = require("path");
const { pathToFileURL } = require("url");
const entry = pathToFileURL(resolve(__dirname, "..", "dist", "index.js")).href;

async function run() {
  await import(entry);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
