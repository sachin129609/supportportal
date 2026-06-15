import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserDashboard from "./pages/UserDashboard";
import AgentDashboard from "./pages/AgentDashboard";
import ConversationPage from "./pages/ConversationPage";
import CreateTicket from "./pages/CreateTicket";
import Settings from "./pages/Settings";
import TicketDetails from "./pages/TicketDetails";
import AdminDashboard from "./pages/AdminDashboard";
import Feedback from "./pages/Feedback";

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<LandingPage />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />
        <Route
  path="/ticket/:id"
  element={<TicketDetails />}
/>

        <Route
          path="/dashboard"
          element={<UserDashboard />}
        />

        <Route
          path="/admin"
          element={<AdminDashboard />}
        />

        <Route
          path="/user-dashboard"
          element={<UserDashboard />}
        />

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/agent-dashboard"
          element={<AgentDashboard />}
        />
        {/* CONVERSATION */}

        <Route
          path="/conversation/:id?"
          element={<ConversationPage />}
        />

        <Route
          path="/create-ticket"
          element={<CreateTicket />}
        />

        <Route
          path="/settings"
          element={<Settings />}
        />

        <Route
          path="/feedback"
          element={<Feedback />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
