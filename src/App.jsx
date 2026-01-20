import React, { useEffect, useState } from "react";
import "./App.scss";

const App = () => {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch("https://api.github.com/users");
        if (!res.ok) throw new Error("Unable to fetch GitHub users");

        const result = await res.json();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim().toLowerCase());
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  const filteredData = debouncedSearch
    ? data.filter((user) =>
        `${user.login}${user.type}${user.id}`
          .toLowerCase()
          .includes(debouncedSearch)
      )
    : data;

  return (
    <div className="app">
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search GitHub users..."
      />

      {loading && <h2>Loading users...</h2>}

      {!loading && error && <h2 className="error">{error}</h2>}

      {!loading && !error && filteredData.length === 0 && (
        <h2>No users found</h2>
      )}

      {!loading && !error && filteredData.length > 0 && (
        <div className="card">
          {filteredData.map((user) => (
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
      )}
    </div>
  );
};

export default App;
