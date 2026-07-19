import { bootstrapApplication } from './app.bootstrap';

bootstrapApplication().catch((error: unknown) => {
  console.error('Failed to start application', error);
  process.exit(1);
});
