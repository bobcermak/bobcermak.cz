// Stops the suite before the first submit unless the site says it is a test build
const guard = async () => {
  const url = process.env.PREVIEW_URL;
  if (!url) throw new Error("Set PREVIEW_URL to the address of the Netlify preview");
  const html = await (await fetch(url)).text();
  const appEnv = html.match(/<meta name="app-env" content="([^"]*)"/)?.[1];
  if (appEnv !== "test") throw new Error(`${url} has app-env "${appEnv ?? "missing"}", only "test" may be submitted to`);
};

export default guard;