export default function ChatHeader({
  title,
  subtitle,
  avatar,
  onToggleSidebar,
}: {
  title: string;
  subtitle: string;
  avatar?: React.ReactNode;
  onToggleSidebar: () => void;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-700 bg-gray-900/80 backdrop-blur-sm shrink-0">
      <button
        onClick={onToggleSidebar}
        className="lg:hidden text-gray-400 hover:text-gray-200 p-1 -ml-1"
        aria-label="Toggle sidebar"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      {avatar}
      <div className="min-w-0">
        <h2 className="text-lg font-semibold text-gray-200 truncate">{title}</h2>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
    </div>
  );
}
