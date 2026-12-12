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
import Products from './pages/Products';

// Import application styles.
import './App.css';


/* =========================================
   MAIN APPLICATION
========================================= */

function App() {

    return (

        <BrowserRouter>

            <div className="app">

                {/* =====================================
                    SHARED NAVIGATION HEADER
                ===================================== */}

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

                    {/* Financial Products Marketplace */}
                    <Route
                        path="/products"
                        element={<Products />}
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

                    {/* =====================================
                        FALLBACK ROUTE
                    ===================================== */}

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>


                {/* =====================================
                    SHARED FOOTER
                ===================================== */}

                <Footer />

            </div>

        </BrowserRouter>

    );

}


/* =========================================
   EXPORT MAIN APPLICATION
========================================= */

export default App;