export const PROJECT = {
  name: 'EnsembleLab',
  organization: 'TDA',
  developer: 'Puneeth Ram',
  githubUsername: 'dk0204-tech',
  repositoryUrl: 'https://github.com/dk0204-tech/TDA',
  profileUrl: 'https://github.com/dk0204-tech',
  type: 'Educational Machine Learning Platform',
  version: '1.0.0',
} as const;

const configuredGithubUrl = (import.meta.env.VITE_GITHUB_URL as string | undefined)?.trim();

export const GITHUB_URL = configuredGithubUrl || PROJECT.repositoryUrl;
export const GITHUB_PROFILE_URL = PROJECT.profileUrl;
export const APP_VERSION = PROJECT.version;
