/* =========================================
   SHEROCK FINANCIAL 2.0
   Main Application Component
   Save Smarter. Grow Stronger.
========================================= */

// Import React Router components.
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

// Import shared components.
import Header from './components/Header';
import Footer from './components/Footer';

// Import application pages.
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import SavingsGoals from './pages/SavingsGoals';
import Investments from './pages/Investments';

// Import application styles.
import './App.css';

/* =========================================
   MAIN APPLICATION
========================================= */

function App() {

    return (

        <BrowserRouter>

            <div className="app">

                {/* Shared Navigation Header */}
                <Header />

                {/* =====================================
                    APPLICATION ROUTES
                ===================================== */}

                <Routes>

                    {/* Homepage */}
                    <Route
                        path="/"
                        element={<Home />}
                    />

                    {/* Financial Dashboard */}
                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    {/* Savings Goals */}
                    <Route
                        path="/savings-goals"
                        element={<SavingsGoals />}
                    />

                    {/* My Investments */}
                    <Route
                        path="/investments"
                        element={<Investments />}
                    />

                    {/* Fallback Route */}
                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>

                {/* Shared Footer */}
                <Footer />

            </div>

        </BrowserRouter>

    );

}

export default App;