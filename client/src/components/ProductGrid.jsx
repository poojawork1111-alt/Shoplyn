import ProductCard from './ProductCard';

export default function ProductGrid({ products = [], view = 'grid', columns = 4 }) {
  if (view === 'list') {
    return (
      <div className="space-y-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} view="list" />
        ))}
      </div>
    );
  }

  const gridCols =
    columns === 3
      ? 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  return (
    <div className={`grid gap-2.5 sm:gap-4 ${gridCols}`}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} view="grid" />
      ))}
    </div>
  );
}
