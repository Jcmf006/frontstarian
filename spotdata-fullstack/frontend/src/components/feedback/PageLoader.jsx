export function PageLoader({ label = "Carregando…" }) {
  return (
    <div className="page-loader">
      <span className="spinner spinner--lg" />
      <span className="page-loader-label">{label}</span>
    </div>
  );
}
