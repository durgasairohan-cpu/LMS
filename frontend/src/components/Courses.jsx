import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Courses({ courses, enrolledCourses }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [tempQuery, setTempQuery] = useState('');

  const handleSearch = () => {
    setSearchQuery(tempQuery);
  };

  const handleClear = () => {
    setTempQuery('');
    setSearchQuery('');
  };

  const filteredCourses = courses.filter((course) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      course.title.toLowerCase().includes(query) ||
      course.category.toLowerCase().includes(query) ||
      (course.instructor && course.instructor.toLowerCase().includes(query)) ||
      (course.difficulty && course.difficulty.toLowerCase().includes(query))
    );
  });

  return (
    <div className="courses-container">
      <h1 className="page-title">Explore Our Courses</h1>
      <p className="page-subtitle">Learn skills that are in high demand today. Start learning now.</p>

      <div className="courses-search-wrapper">
        <div className="courses-search-bar">
          <div className="search-input-container">
            <input
              type="text"
              placeholder="Search courses..."
              value={tempQuery}
              onChange={(e) => setTempQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearch();
              }}
              className="search-input-field"
            />
            {tempQuery && (
              <button
                onClick={handleClear}
                className="search-clear-btn"
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>
          <button
            onClick={handleSearch}
            className="btn btn-primary search-btn"
          >
            🔍 Search
          </button>
        </div>
      </div>

      <div className="courses-grid">
        {filteredCourses.length > 0 ? (
          filteredCourses.map((course) => {
            const isEnrolled = enrolledCourses.some(e => e.id === course.id);
            return (
              <div 
                key={course.id} 
                className="course-card" 
                style={{ cursor: 'pointer' }} 
                onClick={() => navigate(`/courses/${course.id}`)}
              >
                <div style={{ width: '100%', height: '160px', overflow: 'hidden', borderRadius: '12px', marginBottom: '16px', position: 'relative', border: '1px solid var(--border)' }}>
                  {course.image && (
                    <img 
                      src={course.image} 
                      alt={course.title} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  )}
                  <span className="course-difficulty" style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: 'var(--background)', color: 'var(--accent)', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '700' }}>
                    {course.difficulty}
                  </span>
                  <span style={{ position: 'absolute', bottom: '10px', left: '10px', fontSize: '24px', backgroundColor: 'var(--social-bg)', padding: '4px 8px', borderRadius: '6px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    {course.icon}
                  </span>
                </div>
                <div className="course-body">
                  <span className="course-category">{course.category}</span>
                  <h3>{course.title}</h3>
                  <p className="course-instructor">By {course.instructor}</p>
                  <div className="course-meta">
                    <span className="course-rating">⭐ {course.rating} ({course.reviews})</span>
                    <span className="course-duration">⏱️ {course.duration}</span>
                  </div>
                </div>
                <div className="course-footer" onClick={(e) => e.stopPropagation()}>
                  <span className="course-price">{course.price}</span>
                  <button 
                    className={`btn btn-sm ${isEnrolled ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => navigate(`/courses/${course.id}`)}
                  >
                    {isEnrolled ? 'Resume Course' : 'View Details'}
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="courses-no-results">
            <span className="no-results-icon">🔍</span>
            <h3 className="no-results-title">No Courses Found</h3>
            <p className="no-results-text">
              We couldn't find any courses matching "{searchQuery}". Try adjusting your keywords or search query.
            </p>
            <button 
              onClick={handleClear} 
              className="btn btn-secondary"
            >
              Reset Search
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
