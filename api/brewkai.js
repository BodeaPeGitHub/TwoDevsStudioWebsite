import handler from '../server/coffee/handler.js';
import pushHandler from '../server/coffee/push-handler.js';
import { withProgram } from '../server/coffee/program.js';

// Keep Brewkai's existing public worker URL while sharing its fixed-scope
// function, leaving room for Kune within the existing Vercel function limit.
export default (req, res) => withProgram('brewkai', () => {
  const url = new URL(req.url, 'https://www.twodevsstudio.com');
  const route = req.query?.route ?? url.searchParams.get('route');
  return route === 'worker' || url.pathname === '/api/brewkai-push'
    ? pushHandler(req, res)
    : handler(req, res);
});
