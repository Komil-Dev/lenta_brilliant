import { Link } from "react-router-dom";
export default function PageNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background text-foreground">
      <div className="max-w-md w-full text-center">
        <p className="text-7xl font-light text-muted-foreground/30">404</p>
        <div className="mx-auto mt-3 h-px w-16 bg-gold" />
        <h1 className="mt-6 text-2xl font-semibold">Page Not Found</h1>
        <p className="mt-3 text-muted-foreground">The page you requested could not be found.</p>
        <Link to="/" className="mt-7 inline-flex rounded-xl bg-foreground px-5 py-3 text-sm font-semibold text-background">Go Home</Link>
      </div>
    </div>
  );
}
