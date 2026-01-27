import { useEffect, useState } from "react";
import "./App.scss";

const USERS_PER_PAGE = 10;

const App = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // fetch users ONCE using old API
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch("https://api.github.com/users");
        if (!res.ok) throw new Error("Failed to fetch users");

        const data = await res.json();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim().toLowerCase());
      setPage(1); // reset page on search
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  const isSearching = debouncedSearch !== "";

  // filter users
  const filteredUsers = isSearching
    ? users.filter((user) =>
        user.login.toLowerCase().includes(debouncedSearch)
      )
    : users;

  // pagination math
  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const startIndex = (page - 1) * USERS_PER_PAGE;
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + USERS_PER_PAGE
  );

  return (
    <div className="app">
      <input
        type="text"
        placeholder="Search GitHub users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <h2>Loading...</h2>}
      {error && <h2 className="error">{error}</h2>}

      {!loading && !error && paginatedUsers.length === 0 && (
        <h2>No users found</h2>
      )}

      <div className="card">
        {paginatedUsers.map((user) => (
          <div key={user.id}>
            <img src={user.avatar_url} alt={user.login} />
            <strong>{user.login}</strong>
            <div>{user.type}</div>
            <a href={user.html_url} target="_blank" rel="noreferrer">
              View Profile
            </a>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
