export default function FoodLogsLoading() {
  return (
    <main
      className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6 lg:px-8"
      aria-busy="true"
    >
      <div className="mb-6 h-5 w-36 animate-pulse rounded bg-gray-200" />
      <div className="mb-2 h-8 w-48 animate-pulse rounded bg-gray-200" />
      <div className="mb-8 h-4 w-64 animate-pulse rounded bg-gray-200" />
      <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-16 animate-pulse border-b border-gray-100 last:border-0"
          />
        ))}
      </div>
    </main>
  );
}
