/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "node",
  clearMocks: true,
  transform: {
    "^.+\\.tsx?$": "@swc/jest",
  },
};
