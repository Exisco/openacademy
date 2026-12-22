import { createRoot } from 'react-dom/client';
import { App } from './App';
import { connectBackend } from './backend';

const root = document.getElementById('teacher-app')!;
const published = JSON.parse(root.dataset.published ?? '[]') as string[];

const backend = await connectBackend();
createRoot(root).render(
  backend ? (
    <App backend={backend} published={published} />
  ) : (
    <>
      <h1 className="masthead-title">Teacher sign-up isn't open yet</h1>
      <p className="mt-4 text-lede">Keep your invitation code. It will work once we open.</p>
    </>
  ),
);
