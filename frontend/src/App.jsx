import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Homepage from './components/Homepage';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Auth from './components/Auth';
import SelectRole from './components/SelectRole';
import CourseDetails from './components/CourseDetails';
import Courses from './components/Courses';
import About from './components/About';
import StudentDashboard from './components/Student';
import InstructorDashboard from './components/Instructor';
import Privacy from './components/Privacy';
import logoImg from './assets/logo_lms.png';
import './App.css';

// Import Courses Database
import { INITIAL_COURSES } from './coursesData';


// Route Guard for Authenticated / Role-Authorized Routes
function ProtectedRoute({ currentUser, allowedRole, children }) {
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRole && currentUser.role !== allowedRole) {
    if (currentUser.role === 'student') return <Navigate to="/student" replace />;
    if (currentUser.role === 'instructor') return <Navigate to="/instructor" replace />;
    return <Navigate to="/select-role" replace />;
  }
  return children;
}

// Route Guard for Guests (Login / Signup pages should not be accessible if already logged in)
function GuestRoute({ currentUser, children }) {
  if (currentUser) {
    if (currentUser.role === 'student') return <Navigate to="/student" replace />;
    if (currentUser.role === 'instructor') return <Navigate to="/instructor" replace />;
    return <Navigate to="/select-role" replace />;
  }
  return children;
}

// Route Guard for Role Selection
function SelectRoleRoute({ currentUser, children }) {
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser.role) {
    return <Navigate to={currentUser.role === 'instructor' ? '/instructor' : '/student'} replace />;
  }
  return children;
}

function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });
  
  // Load currentUser from localStorage to preserve session
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  // Track course list in state
  const [courses, setCourses] = useState(INITIAL_COURSES);

  // Track enrolled courses in state
  const [enrolledCourses, setEnrolledCourses] = useState([
    {
      id: 1,
      title: 'Introduction to Computer Science',
      category: 'Technology',
      instructor: 'Dr. Sarah Jenkins',
      icon: '💻',
      duration: '8 weeks',
      completedLectures: 5,
      completedLectureIds: ['cs1', 'cs2', 'cs3', 'cs4', 'cs5'],
      totalLectures: 8
    },
    {
      id: 2,
      title: 'Advanced Web Design & UI/UX',
      category: 'Design',
      instructor: 'Alex Rivera',
      icon: '🎨',
      duration: '6 weeks',
      completedLectures: 3,
      completedLectureIds: ['wd1', 'wd2', 'wd3'],
      totalLectures: 10
    }
  ]);

  // Keep track of user course ratings
  const [ratings, setRatings] = useState(() => {
    return JSON.parse(localStorage.getItem('ratings')) || { 1: 5, 2: 4 };
  });

  // Keep theme class updated on html node
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Prepopulate database with default student and instructor accounts
  useEffect(() => {
    const savedUsersStr = localStorage.getItem('users');
    if (!savedUsersStr) {
      const defaultUsers = [
        {
          name: 'Default Student',
          email: 'student@lms.com',
          password: 'Student@123',
          role: 'student',
          avatar: 'S'
        },
        {
          name: 'Default Instructor',
          email: 'instructor@lms.com',
          password: 'Instructor@123',
          role: 'instructor',
          avatar: 'I'
        }
      ];
      localStorage.setItem('users', JSON.stringify(defaultUsers));
    } else {
      // Smart check: update old passwords to match complexity requirements if they exist in localStorage
      try {
        let savedUsers = JSON.parse(savedUsersStr);
        let updated = false;
        savedUsers = savedUsers.map(u => {
          if (u.email === 'student@lms.com' && u.password === 'student123') {
            u.password = 'Student@123';
            updated = true;
          }
          if (u.email === 'instructor@lms.com' && u.password === 'instructor123') {
            u.password = 'Instructor@123';
            updated = true;
          }
          return u;
        });
        if (updated) {
          localStorage.setItem('users', JSON.stringify(savedUsers));
        }
      } catch (e) {
        console.error("Failed to parse users", e);
      }
    }
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('user');
  };

  const handleEnroll = (courseId, studentDetails) => {
    const courseObj = INITIAL_COURSES.find(c => c.id === courseId);
    if (!courseObj) return;

    const totalLecs = courseObj.structure 
      ? courseObj.structure.reduce((acc, m) => acc + m.lectures.length, 0)
      : 0;

    const newEnrollment = {
      id: courseId,
      title: courseObj.title,
      category: courseObj.category,
      instructor: courseObj.instructor,
      icon: courseObj.icon,
      duration: courseObj.duration,
      completedLectures: 0,
      completedLectureIds: [],
      totalLectures: totalLecs,
      studentDetails: studentDetails
    };

    setEnrolledCourses(prev => [...prev, newEnrollment]);
  };

  const handleUpdateLectureProgress = (courseId, lectureId) => {
    setEnrolledCourses(prev => prev.map(course => {
      if (course.id === courseId) {
        const alreadyCompleted = course.completedLectureIds.includes(lectureId);
        if (alreadyCompleted) return course;

        const updatedIds = [...course.completedLectureIds, lectureId];
        return {
          ...course,
          completedLectureIds: updatedIds,
          completedLectures: updatedIds.length
        };
      }
      return course;
    }));
  };

  const handleRateCourse = (courseId, stars) => {
    const updated = {
      ...ratings,
      [courseId]: stars
    };
    setRatings(updated);
    localStorage.setItem('ratings', JSON.stringify(updated));
  };

  return (
    <>
      {/* Global Responsive Navbar */}
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        currentUser={currentUser}
        handleLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="app-main-content">
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/courses" element={<Courses courses={courses} enrolledCourses={enrolledCourses} />} />
          
          {/* Dynamic Details Page (serves as preview or learning player depending on enrollment) */}
          <Route 
            path="/courses/:id" 
            element={
              <CourseDetails 
                currentUser={currentUser}
                courses={courses}
                enrolledCourses={enrolledCourses}
                onEnroll={handleEnroll}
                onUpdateLectureProgress={handleUpdateLectureProgress}
                ratings={ratings}
                onRateCourse={handleRateCourse}
              />
            } 
          />
          
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/contact" element={<Contact />} />
          
          {/* Auth Routes */}
          <Route path="/signup" element={<GuestRoute currentUser={currentUser}><Auth setCurrentUser={setCurrentUser} /></GuestRoute>} />
          <Route path="/login" element={<GuestRoute currentUser={currentUser}><Auth setCurrentUser={setCurrentUser} /></GuestRoute>} />
          <Route path="/select-role" element={<SelectRoleRoute currentUser={currentUser}><SelectRole currentUser={currentUser} setCurrentUser={setCurrentUser} /></SelectRoleRoute>} />
          
          {/* Dashboards */}
          <Route 
            path="/student" 
            element={
              <ProtectedRoute currentUser={currentUser} allowedRole="student">
                <StudentDashboard currentUser={currentUser} enrolledCourses={enrolledCourses} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/instructor" 
            element={
              <ProtectedRoute currentUser={currentUser} allowedRole="instructor">
                <InstructorDashboard 
                  currentUser={currentUser} 
                  courses={courses} 
                  setCourses={setCourses} 
                  enrolledCourses={enrolledCourses} 
                />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>

      {/* Footer */}
      <Footer />
    </>
  );
}

export default App;

