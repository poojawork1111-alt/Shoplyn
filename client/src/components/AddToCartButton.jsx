import { useState } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { addToCart, setCartDrawerOpen } from '../redux/cartSlice';

export default function AddToCartButton({
  product,
  quantity = 1,
  selectedColor = '',
  selectedSize = '',
  className = '',
  label = 'Add to Cart',
  openDrawer = false,
  iconSize = 16,
}) {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);

  const outOfStock = !product || product.stock < 1;

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || busy) return;

    setBusy(true);
    try {
      await dispatch(
        addToCart({
          product,
          quantity,
          selectedColor: selectedColor || product.colors?.[0]?.name || '',
          selectedSize: selectedSize || product.sizes?.[0] || '',
        })
      ).unwrap();

      setAdded(true);
      toast.success(`${product.name} added to bag`);
      if (openDrawer) {
        dispatch(setCartDrawerOpen(true));
      }
      setTimeout(() => setAdded(false), 1400);
    } catch (err) {
      toast.error(err || 'Could not add item to cart');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={outOfStock || busy}
      className={`btn-primary ${className}`}
    >
      {added ? <Check size={iconSize} /> : <ShoppingBag size={iconSize} />}
      <span>{outOfStock ? 'Out of Stock' : added ? 'Added' : label}</span>
    </button>
  );
}
