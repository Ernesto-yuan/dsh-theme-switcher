/**
 * Host half of the Liquid Glass bundle.
 *
 * The whole skin is a browser stylesheet, so this half only has to exist: the
 * `dsh.client` manifest section makes the Loader mount `./client.js` into the
 * page, and the client half installs the stylesheet there. No Host service,
 * tool, or config is involved.
 */
export function apply() {}
