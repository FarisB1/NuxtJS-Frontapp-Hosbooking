npm version patch → bumps the last number (e.g., 1.0.0 → 1.0.1)
npm version minor → bumps the middle number (e.g., 1.0.0 → 1.1.0)
npm version major → bumps the first number (e.g., 1.0.0 → 2.0.0)

Creating a Release
npm version patch    # OR npm version minor / major
npm run build
git push && git push --tags

Verify Git Tag
git tag