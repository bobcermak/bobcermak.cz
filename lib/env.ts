export const appEnv = () => (process.env.APP_ENV === "production" ? "production" : "test");
export const isProduction = () => appEnv() === "production";
export const dbSchema = () => (isProduction() ? "public" : "test");