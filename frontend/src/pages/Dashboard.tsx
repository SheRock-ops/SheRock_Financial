/* =========================================
   SHEROCK FINANCIAL 2.0
   Financial Dashboard Component
   Save Smarter. Grow Stronger.
========================================= */

// Import React hooks.
import { useEffect, useState } from 'react';

// Import dashboard model and API service.
import type { DashboardData } from '../models/Dashboard';
import { getDashboardData } from '../services/dashboardService';

// Import dashboard styles.
import './Dashboard.css';

function Dashboard() {

    // Store financial data retrieved from the backend.
    const [dashboard, setDashboard] =
        useState<DashboardData | null>(null);

    // Track loading and error states.
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    /* =====================================
       LOAD FINANCIAL DATA
    ===================================== */

    useEffect(() => {

        let isActive = true;

        async function loadDashboard() {

            try {

                const data = await getDashboardData();

                if (isActive) {
                    setDashboard(data);
                }

            } catch (error) {

                if (isActive) {

                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : 'Unable to load dashboard.'
                    );

                }

            } finally {

                if (isActive) {
                    setIsLoading(false);
                }

            }

        }

        loadDashboard();

        return () => {
            isActive = false;
        };

    }, []);

    /* =====================================
       FORMAT CANADIAN CURRENCY
    ===================================== */

    function formatCurrency(amount: number): string {

        return new Intl.NumberFormat('en-CA', {
            style: 'currency',
            currency: 'CAD'
        }).format(amount);

    }

    return (

        <main className="financial-dashboard">

            {/* Dashboard Introduction */}
            <section className="dashboard-welcome">

                <p className="section-label">
                    YOUR FINANCIAL JOURNEY
                </p>

                <h1>
                    Welcome, {dashboard?.firstName || 'Member'}!
                </h1>

                <p>
                    Your financial future starts with smart decisions.
                    Explore your savings, investments, and financial goals.
                </p>

            </section>

            {/* Loading State */}
            {isLoading && (

                <p className="dashboard-message" role="status">
                    Loading your financial overview...
                </p>

            )}

            {/* Error State */}
            {errorMessage && (

                <p className="dashboard-error" role="alert">
                    {errorMessage}
                </p>

            )}

            {/* Financial Overview */}
            {dashboard && (

                <>

                    <section className="dashboard-overview">

                        <p className="section-label">
                            YOUR FINANCIAL SNAPSHOT
                        </p>

                        <h2>Your Financial Overview</h2>

                        <p>
                            A quick look at your recorded savings
                            goals and investments.
                        </p>

                        <div className="dashboard-summary">

                            <article className="summary-card">

                                <h3>Total Savings</h3>

                                <h2>
                                    {formatCurrency(dashboard.totalSavings)}
                                </h2>

                                <p>Your accumulated savings</p>

                            </article>

                            <article className="summary-card">

                                <h3>Total Investments</h3>

                                <h2>
                                    {formatCurrency(dashboard.totalInvestments)}
                                </h2>

                                <p>Your investment portfolio</p>

                            </article>

                            <article className="summary-card">

                                <h3>Active Savings Goals</h3>

                                <h2>{dashboard.activeGoals}</h2>

                                <p>Your financial milestones</p>

                            </article>

                            <article className="summary-card">

                                <h3>Projected Returns</h3>

                                <h2>
                                    {formatCurrency(dashboard.projectedReturns)}
                                </h2>

                                <p>Your potential investment growth</p>

                            </article>

                        </div>

                    </section>

                    {/* Savings Progress */}
                    <section className="dashboard-progress">

                        <p className="section-label">
                            EVERY DOLLAR COUNTS
                        </p>

                        <h2>Your Savings Journey</h2>

                        <div className="progress-details">

                            <span>
                                {formatCurrency(dashboard.totalSavings)}
                                {' of '}
                                {formatCurrency(dashboard.totalTarget)}
                            </span>

                            <strong>
                                {dashboard.savingsProgress.toFixed(2)}%
                            </strong>

                        </div>

                        <div
                            className="progress-track"
                            role="progressbar"
                            aria-label="Savings progress"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.min(
                                100,
                                Math.max(0, dashboard.savingsProgress)
                            )}
                        >

                            <div
                                className="progress-fill"
                                style={{
                                    width: `${Math.min(
                                        100,
                                        Math.max(0, dashboard.savingsProgress)
                                    )}%`
                                }}
                            />

                        </div>

                        <p>
                            {dashboard.completedGoals} of{' '}
                            {dashboard.totalGoals} savings goals completed.
                        </p>

                    </section>

                </>

            )}

        </main>

    );

}

export default Dashboard;