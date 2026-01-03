import React, { useEffect, useState } from "react";
import "./App.scss";

const App = () => {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("https://api.github.com/users")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((d) => setData(d))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.toLowerCase());
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const filteredData = debouncedSearch
    ? data.filter((user) =>
        (
          user.login +
          user.type +
          user.id
        )
          .toString()
          .toLowerCase()
          .includes(debouncedSearch)
      )
    : data;

  if (loading) return <h2>Loading...</h2>;
  if (error) return <h2>{error}</h2>;

  return (
    <div>
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search GitHub users"
      />

      <div className="card">
        {filteredData.map((user) => (
          <div key={user.id}>
            <img
              src={user.avatar_url}
              alt={user.login}
              height="150"
            />
            <div><strong>{user.login}</strong></div>
            <div>{user.type}</div>
            <a href={user.html_url} target="_blank" rel="noreferrer">
              View Profile
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
