import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './CourseDetails.css';

// Import Assets
import compSciThumb from '../assets/computer_science_thumb.png';
import webDesignThumb from '../assets/web_design_thumb.png';
import dataScienceThumb from '../assets/data_science_thumb.png';
import jsCourseThumb from '../assets/javascript_course_thumb.png';

export default function CourseDetails({ 
  currentUser, 
  courses, 
  enrolledCourses, 
  onEnroll, 
  onUpdateLectureProgress, 
  ratings, 
  onRateCourse 
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const courseId = parseInt(id, 10);
  
  // Find the selected course
  const course = courses.find(c => c.id === courseId);

  // States for player view
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [activeLecture, setActiveLecture] = useState(() => {
    return course.structure && course.structure[0] && course.structure[0].lectures[0]
      ? course.structure[0].lectures[0]
      : { id: 'default', title: 'Course Overview', duration: '10 minutes', code: '1.1' };
  });
  const [isPlaying, setIsPlaying] = useState(false);

  // States for enrollment form modal
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    studentId: '',
    phone: '',
    email: '',
    department: '',
    year: 'First Year',
    dob: ''
  });

  // Sync active lecture when course changes
  React.useEffect(() => {
    if (course && course.structure && course.structure[0] && course.structure[0].lectures[0]) {
      setActiveLecture(course.structure[0].lectures[0]);
      setActiveModuleIndex(0);
      setIsPlaying(false);
    }
  }, [courseId, course]);

  if (!course) {
    return (
      <div className="course-page-container">
        <h2>Course not found</h2>
        <button onClick={() => navigate('/courses')} className="btn btn-secondary">Back to Courses</button>
      </div>
    );
  }

  // Get image based on course title or id
  const getCourseImage = (cId) => {
    switch (cId) {
      case 1: return compSciThumb;
      case 2: return webDesignThumb;
      case 3: return dataScienceThumb;
      case 5: return jsCourseThumb;
      default: return compSciThumb;
    }
  };

  const isEnrolled = enrolledCourses.some(e => e.id === courseId);
  const enrollmentInfo = enrolledCourses.find(e => e.id === courseId);
  
  // Get active user rating or default 0
  const userRating = ratings[courseId] || 0;

  const handleEnrollClick = () => {
    if (!currentUser) {
      alert('Please log in or sign up first to enroll in this course.');
      navigate('/signup');
      return;
    }
    if (currentUser.role !== 'student') {
      alert('Only student profiles can enroll in courses.');
      return;
    }
    setEnrollForm({
      studentId: '',
      phone: '',
      email: currentUser.email || '',
      department: '',
      year: 'First Year',
      dob: ''
    });
    setShowEnrollModal(true);
  };

  const handleLectureSelect = (lecture, moduleIndex) => {
    setActiveLecture(lecture);
    setIsPlaying(false);
  };

  const handleMarkComplete = () => {
    if (!enrollmentInfo) return;
    
    // Check if already completed this lecture in local track
    const isCompleted = enrollmentInfo.completedLectureIds?.includes(activeLecture.id);
    if (isCompleted) {
      alert('This lecture is already marked complete!');
      return;
    }

    onUpdateLectureProgress(courseId, activeLecture.id);
  };

  return (
    <div className="course-page-container">
      {/* Back Button */}
      <button onClick={() => navigate(isEnrolled ? '/student' : '/courses')} className="course-back-btn">
        ← Back to {isEnrolled ? 'Dashboard' : 'Catalog'}
      </button>

      {/* Main split-screen layout */}
      {!isEnrolled ? (
        /* ================= PREVIEW MODE (NOT ENROLLED) ================= */
        <div className="course-split-layout">
          
          {/* Left: Description & Accordion */}
          <div className="course-preview-left">
            <div className="course-header-section">
              <div className="course-meta-pills">
                <span className="meta-pill difficulty">{course.difficulty}</span>
                <span className="meta-pill category">{course.category}</span>
              </div>
              <h1>{course.title}</h1>
              <p className="course-instructor">Instructor: <strong>{course.instructor}</strong></p>
            </div>

            <div className="course-description-card">
              <h3>About this Course</h3>
              <p>{course.description}</p>
            </div>

            <div className="course-structure-section">
              <h3 className="structure-title">Course Structure</h3>
              <div className="accordion-container">
                {course.structure && course.structure.map((module, mIdx) => (
                  <div key={mIdx} className="accordion-group">
                    <button 
                      className="accordion-header"
                      onClick={() => setActiveModuleIndex(activeModuleIndex === mIdx ? null : mIdx)}
                    >
                      <div className="accordion-header-left">
                        <span className="accordion-arrow">
                          {activeModuleIndex === mIdx ? '▲' : '▼'}
                        </span>
                        <span>{module.title}</span>
                      </div>
                      <div className="accordion-header-right">
                        {module.lectures.length} lectures - {module.totalTime}
                      </div>
                    </button>

                    {activeModuleIndex === mIdx && (
                      <div className="accordion-content">
                        <ul className="lecture-list">
                          {module.lectures.map((lecture, lIdx) => (
                            <li key={lIdx} className="lecture-item">
                              <div className="lecture-item-left">
                                <span className="lecture-play-icon">▶</span>
                                <span>{lecture.code} {lecture.title}</span>
                              </div>
                              <div className="lecture-item-right">
                                <span 
                                  className="lecture-watch-link" 
                                  onClick={handleEnrollClick}
                                >
                                  Watch
                                </span>
                                <span className="lecture-duration">{lecture.duration}</span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Thumbnail image & Enroll button */}
          <div className="course-preview-right-card">
            <div className="course-preview-img-wrapper">
              <img 
                src={course.image || compSciThumb} 
                alt={course.title} 
                className="course-preview-img" 
              />
            </div>
            <div className="price-tag">{course.price}</div>
            
            <button onClick={handleEnrollClick} className="btn btn-primary btn-block">
              Enroll in Course
            </button>

            <div className="course-quick-details">
              <div className="detail-row">
                <span>Duration</span>
                <strong>{course.duration}</strong>
              </div>
              <div className="detail-row">
                <span>Total Lectures</span>
                <strong>
                  {course.structure ? course.structure.reduce((acc, m) => acc + m.lectures.length, 0) : 0}
                </strong>
              </div>
              <div className="detail-row">
                <span>Rating</span>
                <strong>⭐ {course.rating} ({course.reviews} reviews)</strong>
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* ================= LEARNING MODE (ENROLLED - MATCHING SCREENSHOT) ================= */
        <div className="course-split-layout course-player-layout">
          
          {/* Left Column: Course Structure Accordion & Star Rating */}
          <div className="player-left-col">
            <h3 className="structure-title">Course Structure</h3>
            
            <div className="accordion-container">
              {course.structure && course.structure.map((module, mIdx) => {
                const isExpanded = activeModuleIndex === mIdx;
                return (
                  <div key={mIdx} className="accordion-group">
                    <button 
                      className="accordion-header"
                      onClick={() => setActiveModuleIndex(isExpanded ? null : mIdx)}
                    >
                      <div className="accordion-header-left">
                        <span className="accordion-arrow">
                          {isExpanded ? '∧' : '∨'}
                        </span>
                        <span>{module.title}</span>
                      </div>
                      <div className="accordion-header-right">
                        {module.lectures.length} lectures - {module.totalTime}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="accordion-content">
                        <ul className="lecture-list">
                          {module.lectures.map((lecture, lIdx) => {
                            const isCurrent = activeLecture.id === lecture.id;
                            const isLectureCompleted = enrollmentInfo.completedLectureIds?.includes(lecture.id);
                            return (
                              <li key={lIdx} className={`lecture-item ${isCurrent ? 'active' : ''}`}>
                                <div className="lecture-item-left">
                                  <span className="lecture-play-icon">
                                    {isLectureCompleted ? '✅' : '▶'}
                                  </span>
                                  <span>{lecture.title}</span>
                                </div>
                                <div className="lecture-item-right">
                                  <span 
                                    className="lecture-watch-link"
                                    onClick={() => handleLectureSelect(lecture, mIdx)}
                                  >
                                    Watch
                                  </span>
                                  <span className="lecture-duration">{lecture.duration}</span>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Rate this Course Section */}
            <div className="rating-section">
              <span>Rate this Course:</span>
              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => onRateCourse(courseId, star)}
                    className={`star-btn ${star <= userRating ? 'filled' : ''}`}
                    title={`Rate ${star} Stars`}
                  >
                    ★
                  </button>
                ))}
              </div>
              {userRating > 0 && <span style={{fontSize: '13px', fontWeight: '500', color: 'var(--text-muted)'}}>(You rated: {userRating} ★)</span>}
            </div>
          </div>

          {/* Right Column: Video player, title & mark complete */}
          <div className="player-right-col">
            <div className="video-player-container">
              {isPlaying && activeLecture.videoUrl ? (
                <iframe
                  width="100%"
                  height="100%"
                  src={`${activeLecture.videoUrl}?autoplay=1&rel=0`}
                  title={activeLecture.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  style={{ border: 'none' }}
                ></iframe>
              ) : (
                <>
                  <img 
                    src={course.image || compSciThumb} 
                    alt={course.title} 
                    className="video-thumbnail-img" 
                  />
                  <div className="video-play-overlay" onClick={() => setIsPlaying(true)}>
                    <div className="youtube-play-btn">
                      <div className="youtube-play-icon"></div>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="player-bottom-bar">
              <div className="lecture-title-display">
                {activeLecture.code ? `${activeLecture.code} ` : ''}{activeLecture.title}
              </div>
              <button 
                onClick={handleMarkComplete} 
                className="mark-complete-btn"
                disabled={enrollmentInfo.completedLectureIds?.includes(activeLecture.id)}
              >
                {enrollmentInfo.completedLectureIds?.includes(activeLecture.id) 
                  ? 'Completed ✓' 
                  : 'Mark Complete'}
              </button>
            </div>
          </div>

        </div>
      )}

      {showEnrollModal && (
        <div className="enroll-modal-backdrop" onClick={() => setShowEnrollModal(false)}>
          <div className="enroll-modal-container" onClick={(e) => e.stopPropagation()}>
            <button className="enroll-modal-close" onClick={() => setShowEnrollModal(false)}>✕</button>
            <h2 className="enroll-modal-title">Student Enrollment</h2>
            <p className="enroll-modal-subtitle">Please enter your academic details to register for <strong>{course.title}</strong>.</p>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              onEnroll(courseId, enrollForm);
              setShowEnrollModal(false);
            }} className="enroll-form">
              
              <div className="enroll-form-row">
                <div className="enroll-form-group">
                  <label htmlFor="studentId">Student ID</label>
                  <input
                    id="studentId"
                    type="text"
                    required
                    className="enroll-input-field"
                    placeholder="e.g. STU12345"
                    value={enrollForm.studentId}
                    onChange={(e) => setEnrollForm(prev => ({ ...prev, studentId: e.target.value }))}
                  />
                </div>
                
                <div className="enroll-form-group">
                  <label htmlFor="phone">Phone No.</label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    className="enroll-input-field"
                    placeholder="e.g. +1 234 567 890"
                    value={enrollForm.phone}
                    onChange={(e) => setEnrollForm(prev => ({ ...prev, phone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="enroll-form-group">
                <label htmlFor="email">Email ID</label>
                <input
                  id="email"
                  type="email"
                  required
                  className="enroll-input-field"
                  placeholder="name@university.edu"
                  value={enrollForm.email}
                  onChange={(e) => setEnrollForm(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>

              <div className="enroll-form-group">
                <label htmlFor="department">Department</label>
                <input
                  id="department"
                  type="text"
                  required
                  className="enroll-input-field"
                  placeholder="e.g. Computer Science & Engineering"
                  value={enrollForm.department}
                  onChange={(e) => setEnrollForm(prev => ({ ...prev, department: e.target.value }))}
                />
              </div>

              <div className="enroll-form-row">
                <div className="enroll-form-group">
                  <label htmlFor="year">Year</label>
                  <select
                    id="year"
                    className="enroll-input-field"
                    value={enrollForm.year}
                    onChange={(e) => setEnrollForm(prev => ({ ...prev, year: e.target.value }))}
                  >
                    <option value="First Year">First Year</option>
                    <option value="Second Year">Second Year</option>
                    <option value="Third Year">Third Year</option>
                    <option value="Fourth Year">Fourth Year</option>
                  </select>
                </div>

                <div className="enroll-form-group">
                  <label htmlFor="dob">Date of Birth (D.O.B)</label>
                  <input
                    id="dob"
                    type="date"
                    required
                    className="enroll-input-field"
                    value={enrollForm.dob}
                    onChange={(e) => setEnrollForm(prev => ({ ...prev, dob: e.target.value }))}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary enroll-submit-btn">
                Confirm & Enroll
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
