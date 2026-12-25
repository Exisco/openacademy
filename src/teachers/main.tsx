import { createRoot } from 'react-dom/client';
import { App } from './App';
import { connectBackend } from './backend';
import type { ExamName } from './Numbers';
import { messageFor } from './ui';

const root = document.getElementById('teacher-app')!;
const published = JSON.parse(root.dataset.published ?? '[]') as string[];
const exams = JSON.parse(root.dataset.exams ?? '[]') as ExamName[];

const backend = await connectBackend().catch((error: unknown) => messageFor(error));
// While the teacher area is closed, the page keeps what it says about reviewing on GitHub.
if (backend) createRoot(root).render(
  typeof backend === 'string' ? (
    <>
      <h1 className="masthead-title">We can't open the teacher area</h1>
      <p className="mt-4 text-lede" role="alert">{backend}</p>
    </>
  ) : (
    <App backend={backend} published={published} exams={exams} />
  ),
);
