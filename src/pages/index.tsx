import Head from 'next/head';
import React from 'react';
import config from '../../config.json';
import { Input } from '../components/input';
import { useHistory } from '../components/history/hook';
import { History } from '../components/history/History';
import { banner } from '../utils/bin/commands';

// Rendered on the server so the banner is in the initial HTML instead of
// appearing only after the JS bundle loads and hydrates.
const initialHistory = [
  { id: 0, date: new Date(0), command: '', output: banner() },
];

interface IndexPageProps {
  inputRef: React.RefObject<HTMLInputElement>;
}

const IndexPage: React.FC<IndexPageProps> = ({ inputRef }) => {
  const containerRef = React.useRef(null);
  const {
    history,
    command,
    lastCommandIndex,
    setCommand,
    setHistory,
    updateHistory,
    clearHistory,
    setLastCommandIndex,
  } = useHistory(initialHistory);

  React.useEffect(() => {
    // Scroll only the terminal, not the page. scrollIntoView() would also scroll
    // every ancestor, which on mobile (with the keyboard open) shoves the whole
    // page up and leaves the prompt at the top with output hidden above it.
    const container = containerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
    inputRef.current?.focus({ preventScroll: true });
  }, [history]);

  return (
    <>
      <Head>
        <title>{config.title}</title>
      </Head>

      <div className="p-3 md:p-8 overflow-hidden h-full border-2 rounded border-light-yellow dark:border-dark-yellow">
        <div ref={containerRef} className="overflow-y-auto h-full">
          <History history={history} />

          <Input
            inputRef={inputRef}
            containerRef={containerRef}
            command={command}
            history={history}
            lastCommandIndex={lastCommandIndex}
            setCommand={setCommand}
            setHistory={setHistory}
            updateHistory={updateHistory}
            setLastCommandIndex={setLastCommandIndex}
            clearHistory={clearHistory}
          />
        </div>
      </div>
    </>
  );
};

export default IndexPage;
