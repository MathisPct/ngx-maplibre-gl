// Pre-bundling moves maplibre-gl and breaks the URL of its worker.
export default { optimizeDeps: { exclude: ['maplibre-gl'] } };
