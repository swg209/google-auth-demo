export default function AuthCodeError() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-center font-mono text-sm lg:flex">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Authentication Error</h1>
          <p className="mt-4">There was an error during the authentication process.</p>
          <p>Please try signing in again.</p>
        </div>
      </div>
    </main>
  );
}


