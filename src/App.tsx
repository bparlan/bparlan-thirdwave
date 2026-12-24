import React from 'react';
import TerminalDashboard from './components/TerminalDashboard';

export default function App({ initialPath }: { initialPath: string }) {
  return (
    <div id="clean_app_root" className="min-h-screen bg-black antialiased">
      <TerminalDashboard initialPath={initialPath} />
    </div>
  );
}
