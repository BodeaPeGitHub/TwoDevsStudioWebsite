import handler from '../server/coffee/handler.js';
import pushHandler from '../server/coffee/push-handler.js';
import { withProgram } from '../server/coffee/program.js';

// Both routes bind Kune's own database, sessions and worker credentials.
export default (req, res) => withProgram('kune', () => {
  const url = new URL(req.url, 'https://www.twodevsstudio.com');
  const route = req.query?.route ?? url.searchParams.get('route');
  return route === 'worker' || url.pathname === '/api/kune-push'
    ? pushHandler(req, res)
    : handler(req, res);
});
