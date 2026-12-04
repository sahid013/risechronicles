/**
 * npm run validate: checks every file in content/stories against the schema.
 * Runs automatically before `npm run build`. A bad file stops the build with a clear message.
 */
import { ContentValidationError, loadStoriesFromDisk } from '../lib/data/load-stories';

async function main() {
  try {
    const { stories, drafts } = await loadStoriesFromDisk({ includeExample: true });
    console.log(`✅ Content OK: ${stories.length} stor${stories.length === 1 ? 'y' : 'ies'} ready to publish (+ _example.json is valid).`);
    if (drafts.length) {
      console.log(`📝 ${drafts.length} draft(s) skipped until "draft": true is removed:\n${drafts.map((d) => `   • ${d}`).join('\n')}`);
    }
  } catch (err) {
    if (err instanceof ContentValidationError) {
      console.error(err.message);
      process.exit(1);
    }
    throw err;
  }
}

void main();
