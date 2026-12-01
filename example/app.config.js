// EXPO_BASE_URL is the folder the web build is served from (the documentation site sets it).
module.exports = ({ config }) => ({
  ...config,
  experiments: { baseUrl: process.env.EXPO_BASE_URL ?? '' },
});
