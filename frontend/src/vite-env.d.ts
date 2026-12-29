/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the ASP.NET Core Web API, e.g. https://localhost:5001/api */
  readonly VITE_API_BASE_URL?: string;
  /** Set to the string "false" to call the real API instead of the mock layer. */
  readonly VITE_USE_MOCK_DATA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
