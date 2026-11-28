import { eveChannel } from "eve/channels/eve";
import { httpBasic, localDev, placeholderAuth, vercelOidc } from "eve/channels/auth";

// Production (`eve start`) rejects every request unless an authenticator accepts it.
// For a quick self-hosted run, set EVE_BASIC_AUTH_USER and EVE_BASIC_AUTH_PASSWORD to
// enable a shared username/password. Leave them unset and production stays closed.
const basicUser = process.env.EVE_BASIC_AUTH_USER;
const basicPassword = process.env.EVE_BASIC_AUTH_PASSWORD;

export default eveChannel({
  auth: [
    // Lets the eve TUI and your Vercel deployments reach the deployed agent.
    vercelOidc(),
    // Open on localhost for `eve dev` and the REPL; ignored in production.
    localDev(),
    basicUser && basicPassword
      ? httpBasic({ username: basicUser, password: basicPassword }, { realm: "research-assistant" })
      : // This placeholder will not allow browser requests in production.
        placeholderAuth(),
  ],
});
