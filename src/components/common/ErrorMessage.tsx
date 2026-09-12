interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm dark:bg-red-950/30 dark:border-red-900 dark:text-red-400">
      <p>{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 text-red-600 underline text-xs hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
        >
          Try again
        </button>
      )}
    </div>
  );
}
