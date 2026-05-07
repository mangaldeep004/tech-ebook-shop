import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Advanced Feature: Search & Sort States
  const [searchTerm, setSearchTerm] = useState('reactjs');
  const [searchInput, setSearchInput] = useState('');
  const [sortBy, setSortBy] = useState('relevance'); // 'relevance' or 'newest'
  
  // Advanced Feature: Pagination State
  const [startIndex, setStartIndex] = useState(0);
  
  const { addToCart } = useCart();

  // Async API Call to Google Books
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        // Fetching 12 books at a time, using pagination (startIndex) and sorting
        const response = await fetch(
          `https://www.googleapis.com/books/v1/volumes?q=${searchTerm}&startIndex=${startIndex}&maxResults=12&orderBy=${sortBy}`
        );
        const data = await response.json();
        
        if (data.items) {
          // Format the data to fit our e-commerce needs
          const formattedBooks = data.items.map((item) => ({
            id: item.id,
            title: item.volumeInfo.title,
            image: item.volumeInfo.imageLinks?.thumbnail || 'https://via.placeholder.com/128x192.png?text=No+Cover',
            // Google books doesn't always provide prices, so we generate a mock price based on page count or default to $29.99
            price: item.saleInfo?.listPrice?.amount || (item.volumeInfo.pageCount ? item.volumeInfo.pageCount * 0.1 : 29.99),
            author: item.volumeInfo.authors ? item.volumeInfo.authors[0] : 'Unknown Author'
          }));

          // If it's the first page, replace products. If "Load More", append them.
          if (startIndex === 0) {
            setProducts(formattedBooks);
          } else {
            setProducts((prev) => [...prev, ...formattedBooks]);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [searchTerm, startIndex, sortBy]); // Re-run effect when these states change

  // Handle Search Submission
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim() !== '') {
      setSearchTerm(searchInput);
      setStartIndex(0); // Reset to first page
      setProducts([]); // Clear current products
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">The Dev Bookstore</h1>
      
      {/* Search and Filter Section */}
      <div className="flex flex-col md:flex-row justify-between mb-8 gap-4">
        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-1/2">
          <input 
            type="text" 
            placeholder="Search for JavaScript, Python, UI/UX..." 
            className="border p-2 rounded w-full"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Search
          </button>
        </form>

        <select 
          className="border p-2 rounded"
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setStartIndex(0); // Reset to first page on sort change
          }}
        >
          <option value="relevance">Sort by Relevance</option>
          <option value="newest">Sort by Newest</option>
        </select>
      </div>
      
      {/* Grid Layout mapping through data */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <div key={product.id} className="border p-4 rounded-lg shadow-md flex flex-col bg-white">
            <img src={product.image} alt={product.title} className="h-48 object-contain mb-4" />
            <h2 className="font-semibold text-lg line-clamp-2">{product.title}</h2>
            <p className="text-sm text-gray-500 mb-2">{product.author}</p>
            <p className="text-xl font-bold text-gray-800 mt-2">${product.price.toFixed(2)}</p>
            
            <button 
              onClick={() => addToCart(product)}
              className="mt-auto bg-gray-900 text-white py-2 rounded hover:bg-gray-700 transition"
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>

      {loading && <h2 className="text-center text-2xl mt-10">Loading books...</h2>}

      {/* Pagination: Load More Button */}
      {!loading && products.length > 0 && (
        <div className="flex justify-center mt-8">
          <button 
            onClick={() => setStartIndex(prev => prev + 12)}
            className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-bold hover:bg-gray-300 transition"
          >
            Load More Books
          </button>
        </div>
      )}
    </div>
  );
}