/* =========================================
   SHEROCK FINANCIAL 2.0
   Responsive Header Component
   React Router & PHP Session Integration
========================================= */

// Import React hooks.
import { useState, useEffect } from 'react';

// Import React Router navigation.
import { Link, NavLink } from 'react-router-dom';

// Import authentication model and service.
import type { AuthSession } from '../models/AuthSession';
import { getSession } from '../services/authService';

// Existing PHP application URL.
const PHP_BASE_URL = 'http://localhost/SheRock_Financial';


/* =========================================
   HEADER COMPONENT
========================================= */

function Header() {

    // Store the authentication session.
    const [session, setSession] = useState<AuthSession>({
        isLoggedIn: false,
        firstName: null
    });

    // Track authentication loading.
    const [isLoading, setIsLoading] = useState(true);

    // Track authentication errors.
    const [sessionError, setSessionError] = useState(false);

    // Control the responsive mobile navigation.
    const [menuOpen, setMenuOpen] = useState(false);


    /* =====================================
       RETRIEVE PHP AUTHENTICATION SESSION
    ===================================== */

    useEffect(() => {

        let isMounted = true;

        getSession()
            .then((data) => {

                if (isMounted) {

                    setSession(data);
                    setSessionError(false);

                }

            })
            .catch((error) => {

                console.error('Session error:', error);

                if (isMounted) {

                    setSessionError(true);

                }

            })
            .finally(() => {

                if (isMounted) {

                    setIsLoading(false);

                }

            });

        return () => {

            isMounted = false;

        };

    }, []);


    /* =====================================
       MOBILE NAVIGATION
    ===================================== */

    function closeMenu() {

        setMenuOpen(false);

    }


    /* =====================================
       ACTIVE NAVIGATION STYLING
    ===================================== */

    function getNavClass(
        { isActive }: { isActive: boolean }
    ) {

        return isActive ? 'active' : '';

    }


    /* =====================================
       HEADER CONTENT
    ===================================== */

    return (

        <header className="site-header">

            {/* =====================================
                SHEROCK FINANCIAL LOGO
            ===================================== */}

            <Link
                to="/"
                className="site-logo"
                aria-label="SheRock Financial Home"
                onClick={closeMenu}
            >

                <img
                    src={`${import.meta.env.BASE_URL}images/logo1.png`}
                    alt="SheRock Financial Logo"
                />

            </Link>


            {/* =====================================
                MOBILE NAVIGATION BUTTON
            ===================================== */}

            <button
                type="button"
                className="menu-toggle"
                aria-label={
                    menuOpen
                        ? 'Close navigation menu'
                        : 'Open navigation menu'
                }
                aria-controls="main-navigation"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(
                    (previousState) => !previousState
                )}
            >

                <span></span>
                <span></span>
                <span></span>

            </button>


            {/* =====================================
                MAIN NAVIGATION
            ===================================== */}

            <nav
                className={`site-nav ${menuOpen ? 'nav-open' : ''}`}
                id="main-navigation"
                aria-label="Main Navigation"
            >

                {/* React Homepage */}

                <NavLink
                    to="/"
                    end
                    className={getNavClass}
                    onClick={closeMenu}
                >
                    Home
                </NavLink>


                {/* Existing PHP About Page */}

                <a
                    href={`${PHP_BASE_URL}/about.html`}
                    onClick={closeMenu}
                >
                    About
                </a>


                {/* =====================================
                    REACT FINANCIAL PRODUCTS MARKETPLACE
                ===================================== */}

                <NavLink
                    to="/products"
                    end
                    className={getNavClass}
                    onClick={closeMenu}
                >
                    Products
                </NavLink>


                {/* Existing PHP Investment Calculator */}

                <a
                    href={`${PHP_BASE_URL}/calculator.php`}
                    onClick={closeMenu}
                >
                    Calculator
                </a>


                {/* =====================================
                    AUTHENTICATION NAVIGATION
                ===================================== */}

                {!isLoading && !sessionError && (

                    session.isLoggedIn ? (

                        <>

                            {/* React Financial Dashboard */}

                            <NavLink
                                to="/dashboard"
                                end
                                className={getNavClass}
                                onClick={closeMenu}
                            >
                                Dashboard
                            </NavLink>


                            {/* React Savings Goals */}

                            <NavLink
                                to="/savings-goals"
                                end
                                className={getNavClass}
                                onClick={closeMenu}
                            >
                                Savings Goals
                            </NavLink>


                            {/* React My Investments */}

                            <NavLink
                                to="/investments"
                                end
                                className={getNavClass}
                                onClick={closeMenu}
                            >
                                My Investments
                            </NavLink>


                            {/* Existing PHP Education */}

                            <a
                                href={`${PHP_BASE_URL}/education.php`}
                                onClick={closeMenu}
                            >
                                Education
                            </a>


                            {/* PHP Logout */}

                            <a
                                href={`${PHP_BASE_URL}/logout.php`}
                                className="nav-action"
                                onClick={closeMenu}
                            >
                                Logout
                            </a>

                        </>

                    ) : (

                        /* PHP Login */

                        <a
                            href={`${PHP_BASE_URL}/login.php`}
                            className="nav-action"
                            onClick={closeMenu}
                        >
                            Login
                        </a>

                    )

                )}


                {/* =====================================
                    AUTHENTICATION ERROR
                ===================================== */}

                {sessionError && (

                    <span role="status">
                        Session unavailable
                    </span>

                )}

            </nav>

        </header>

    );

}


/* =========================================
   EXPORT HEADER COMPONENT
========================================= */

export default Header;