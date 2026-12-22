import { createRoot } from 'react-dom/client';
import { App } from './App';
import { connectBackend } from './backend';
import type { ExamName } from './Numbers';

const root = document.getElementById('teacher-app')!;
const published = JSON.parse(root.dataset.published ?? '[]') as string[];
const exams = JSON.parse(root.dataset.exams ?? '[]') as ExamName[];

const backend = await connectBackend();
createRoot(root).render(
  backend ? (
    <App backend={backend} published={published} exams={exams} />
  ) : (
    <>
      <h1 className="masthead-title">Teacher sign-up isn't open yet</h1>
      <p className="mt-4 text-lede">Keep your invitation code. It will work once we open.</p>
    </>
  ),
);
