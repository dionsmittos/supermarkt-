#!/usr/bin/env bash
set -e

cd mobile
npm install
# Update the API base URL in src/api/client.ts with your machine's LAN IP before running on a device
npx expo start
