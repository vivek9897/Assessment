import React, { useEffect, useState, useRef } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { List } from 'react-window';

function Items() {
  const { fetchItems, loading, error } = useData();
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [useVirtualization, setUseVirtualization] = useState(false);
  const [containerWidth, setContainerWidth] = useState(800);
  const itemsPerPage = 10;
  const listRef = useRef();
  const containerRef = useRef();

  useEffect(() => {
    let isMounted = true;

    const loadItems = async () => {
      try {
        const data = await fetchItems({
          page: currentPage,
          limit: itemsPerPage,
          q: searchQuery
        });

        // Only update state if component is still mounted
        if (isMounted) {
          setItems(data.items || data);
          setTotalPages(data.totalPages || 1);
        }
      } catch (err) {
        if (isMounted) {
          console.error('Error fetching items:', err);
        }
      }
    };

    loadItems();

    // Cleanup function to prevent memory leak
    return () => {
      isMounted = false;
    };
  }, [fetchItems, currentPage, searchQuery]);

  // Measure container width for virtualized list
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };

    updateWidth();
    window.addEventListener('resize', updateWidth);

    return () => {
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page on new search
  };

  const handleSearchInputChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to first page on search change
  };

  if (loading && items.length === 0) {
    return (
      <div style={{ padding: 16 }}>
        <p>Loading items...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 16, color: 'red' }}>
        <p>Error: {error}</p>
      </div>
    );
  }

  // Row renderer for virtualized list
  const Row = ({ index, style, ariaAttributes }) => {
    const item = items[index];
    if (!item) return null;

    return (
      <div
        {...ariaAttributes}
        style={{
          ...style,
          padding: '12px 16px',
          borderBottom: '1px solid #e9ecef',
          backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white'
        }}
      >
        <Link
          to={'/items/' + item.id}
          style={{
            textDecoration: 'none',
            color: '#007bff',
            fontSize: 16
          }}
        >
          {item.name}
        </Link>
        <div style={{ fontSize: 12, color: '#6c757d', marginTop: 4 }}>
          {item.category} - ${item.price}
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 20 }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={handleSearchInputChange}
            style={{
              padding: '8px 12px',
              fontSize: 14,
              border: '1px solid #ddd',
              borderRadius: 4,
              flex: 1,
              maxWidth: 400
            }}
          />
          <button
            type="submit"
            style={{
              padding: '8px 16px',
              fontSize: 14,
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer'
            }}
          >
            Search
          </button>
          <label style={{ fontSize: 14, marginLeft: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
            <input
              type="checkbox"
              checked={useVirtualization}
              onChange={(e) => setUseVirtualization(e.target.checked)}
            />
            Enable Virtualization
          </label>
        </form>
      </div>

      {items.length === 0 ? (
        <p>No items found.</p>
      ) : (
        <>
          {useVirtualization ? (
            <div ref={containerRef} style={{ border: '1px solid #e9ecef', borderRadius: 4, overflow: 'hidden' }}>
              <List
                listRef={listRef}
                rowComponent={Row}
                rowCount={items.length}
                rowHeight={70}
                rowProps={{}}
                style={{ height: 500, width: containerWidth }}
              />
            </div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {items.map((item, index) => (
                <li
                  key={item.id}
                  style={{
                    padding: '12px 16px',
                    marginBottom: 8,
                    backgroundColor: '#f8f9fa',
                    borderRadius: 4,
                    border: '1px solid #e9ecef'
                  }}
                >
                  <Link
                    to={'/items/' + item.id}
                    style={{
                      textDecoration: 'none',
                      color: '#007bff',
                      fontSize: 16
                    }}
                  >
                    {item.name}
                  </Link>
                  <div style={{ fontSize: 12, color: '#6c757d', marginTop: 4 }}>
                    {item.category} - ${item.price}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Pagination Controls */}
          <div style={{ marginTop: 20, display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              style={{
                padding: '8px 16px',
                fontSize: 14,
                backgroundColor: currentPage === 1 ? '#e9ecef' : '#007bff',
                color: currentPage === 1 ? '#6c757d' : 'white',
                border: 'none',
                borderRadius: 4,
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
              }}
            >
              Previous
            </button>
            <span style={{ fontSize: 14 }}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              style={{
                padding: '8px 16px',
                fontSize: 14,
                backgroundColor: currentPage === totalPages ? '#e9ecef' : '#007bff',
                color: currentPage === totalPages ? '#6c757d' : 'white',
                border: 'none',
                borderRadius: 4,
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
              }}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Items;