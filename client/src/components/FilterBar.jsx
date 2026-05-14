import { Filter, Search } from 'lucide-react';

export default function FilterBar({ filters, onChange, searchInputRef }) {
  function setField(field, value) {
    onChange({ ...filters, [field]: value });
  }

  return (
    <section className="filter-bar" aria-label="Job filters">
      <label className="search-field">
        <Search size={18} />
        <input
          ref={searchInputRef}
          type="search"
          placeholder="Search title, company, or skill"
          value={filters.search}
          onChange={(event) => setField('search', event.target.value)}
        />
      </label>
      <select value={filters.type} onChange={(event) => setField('type', event.target.value)}>
        <option value="">Any type</option>
        <option value="full-time">Full-time</option>
        <option value="part-time">Part-time</option>
        <option value="contract">Contract</option>
        <option value="remote">Remote</option>
      </select>
      <select value={filters.experience} onChange={(event) => setField('experience', event.target.value)}>
        <option value="">Any level</option>
        <option value="junior">Junior</option>
        <option value="mid">Mid</option>
        <option value="senior">Senior</option>
      </select>
      <input
        type="text"
        placeholder="Location"
        value={filters.location}
        onChange={(event) => setField('location', event.target.value)}
      />
      <select value={filters.sort} onChange={(event) => setField('sort', event.target.value)}>
        <option value="newest">Newest</option>
        <option value="salary">Highest salary</option>
        <option value="deadline">Deadline soon</option>
      </select>
      <button className="button ghost" type="button" onClick={() => onChange({ search: '', type: '', experience: '', location: '', sort: 'newest' })}>
        <Filter size={16} /> Reset
      </button>
    </section>
  );
}
