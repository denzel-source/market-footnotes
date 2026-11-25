# Market Footnotes

Independent company research, initially covering selected NSE companies.

## Source

Prepared from NSE Research Lab saved version 49, commit `255160d659aacbf84fd9d5a85a1cfdde16e7913e`.
The initial migration changes the visible brand to Market Footnotes. Company data is preserved from that source snapshot.

## Files

- `dist/index.html`: page structure, copy and metadata
- `dist/styles.css`: appearance and responsive layout
- `dist/app.js`: navigation, comparisons, rendering and analytics consent
- `dist/data/`: company research and coverage index
- `vercel.json`: static deployment configuration

## Local preview

Run `python -m http.server 8000 --directory dist` and open http://localhost:8000.

## Vercel

Import this repository into your personal Vercel account. Use framework Other, repository root as the Root Directory, no build command, and output directory `dist`. The output directory is also declared in vercel.json. Choose the production project name `marketfootnotes` if available.

After the production address is confirmed, add its exact URL as the `og:url` metadata in dist/index.html and update the GA4 web stream URL. Existing analytics measurement ID and feedback form are retained. Keep analytics optional.

## Future updates

Edit company content in `dist/data/`, including its sources and dates. Review larger changes on a branch using a Vercel preview. Merge approved changes to the production branch to publish. Keep the GitHub repository as the source of truth for this deployment.
