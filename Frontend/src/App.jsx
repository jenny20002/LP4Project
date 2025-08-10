import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import LandingPage from './pages/LandingPage';
import HabitsPage from './pages/HabitsPage';
import Stats from './pages/Stats';
import GoogleCallback from './pages/GoogleCallback';
import PrivateRoute from './components/PrivateRoute'
import SuggestionHistoryPage from './pages/SuggestionHistoryPage';
import SharePage from './pages/SharePage';
import LeaderboardPage from "./pages/LeaderboardPage";
import FriendsPage from "./pages/FriendsPage";



function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/habits" element={<PrivateRoute>
        <HabitsPage />
      </PrivateRoute>} />
      <Route path="/stats" element={<PrivateRoute>
      <Stats />
    </PrivateRoute>}/>
<Route path="/integrations/google/callback" element={<GoogleCallback />} />
 <Route path="/suggestions" element={
  <PrivateRoute><SuggestionHistoryPage /></PrivateRoute>
} />
 <Route path="/share/:token" element={<SharePage />} />

<Route path="/leaderboard" element={
  <PrivateRoute><LeaderboardPage /></PrivateRoute>
} />
<Route path="/friends" element={
  <PrivateRoute><FriendsPage /></PrivateRoute>
} />


      </Routes>
      
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <Router>
      <AnimatedRoutes /> 
    </Router>
  );
}