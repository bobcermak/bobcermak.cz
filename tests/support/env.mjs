const LOCAL_ONLY = ["SUPABASE_URL", "RESEND_BASE_URL"];

export const testEnv = (fakeUrl) => ({
  SUPABASE_URL: fakeUrl,
  SUPABASE_ANON_KEY: "test-anon-key",
  RESEND_BASE_URL: fakeUrl,
  RESEND_API_KEY: "re_test_key",
  CALCULATOR_FROM_EMAIL: "kalkulacka@example.com",
  CONTACT_FROM_EMAIL: "dotazy@example.com",
  LEAD_TO_EMAIL: "majitel@example.com",
  LEAD_RETRY_KEY: "test-retry-key",
  DISCOUNT_SECRET: "test-discount-secret",
  GITHUB_TOKEN: "",
  NEXT_PUBLIC_CLARITY_ID: "",
  APP_ENV: "",
  CONTEXT: "",
  NETLIFY: "",
  EMAIL_ASSETS_URL: "",
});

// Stops the tests when the database or e-mail address is not this computer
export const assertLocal = (env) => {
  for (const name of LOCAL_ONLY) {
    const host = URL.canParse(env[name] ?? "") ? new URL(env[name]).hostname : "";
    if (host !== "127.0.0.1") throw new Error(`${name} has to point to 127.0.0.1, got "${env[name] ?? ""}"`);
  }
};