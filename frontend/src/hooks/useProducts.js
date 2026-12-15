import { useEffect, useState } from 'react';
import { productService } from '../services/api.js';

export default function useProducts(params) {
  const [state, setState] = useState({ products: [], loading: true, error: '' });
  useEffect(() => {
    let active = true;
    productService.list(params)
      .then(({ products }) => { if (active) setState({ products, loading: false, error: '' }); })
      .catch((error) => { if (active) setState({ products: [], loading: false, error: error.message || 'Could not load products.' }); });
    return () => { active = false; };
  }, [params]);
  return state;
}
